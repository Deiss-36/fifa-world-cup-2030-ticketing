const db = require('../config/database');
const QRCode = require('qrcode');
const { generateBookingReference, generateTicketId } = require('./referenceGenerator');
const { sendPaymentConfirmationEmail } = require('./emailService');

async function hasConfirmationEmailBeenSent(bookingId) {
  const [logs] = await db.execute(
    `SELECT id FROM email_logs
     WHERE booking_id = ? AND email_type = 'payment_confirmation' AND status = 'sent'`,
    [bookingId]
  );
  return logs.length > 0;
}

async function generateTicketsForBooking(bookingId, firstName, lastName) {
  const [bookingDetails] = await db.execute(`
    SELECT b.*, m.team_a, m.team_b, m.match_date, m.match_time, m.stage,
           s.name as stadium_name, s.city, s.country
    FROM bookings b
    JOIN matches m ON b.match_id = m.id
    JOIN stadiums s ON m.stadium_id = s.id
    WHERE b.id = ?
  `, [bookingId]);

  if (bookingDetails.length === 0) {
    throw new Error('Booking not found');
  }
  const details = bookingDetails[0];

  const [seats] = await db.execute(`
    SELECT bs.*, s.block_name, s.row_number, s.seat_number, sc.name as category_name
    FROM booking_seats bs
    JOIN seats s ON bs.seat_id = s.id
    LEFT JOIN seat_categories sc ON s.category_id = sc.id
    WHERE bs.booking_id = ?
  `, [bookingId]);

  const [existingTickets] = await db.execute(
    'SELECT * FROM tickets WHERE booking_id = ?',
    [bookingId]
  );

  if (existingTickets.length > 0) {
    return existingTickets.map((ticket, index) => {
      const seat = seats[index] || {};
      return {
        ...ticket,
        block_name: seat.block_name,
        row_number: seat.row_number,
        seat_number: seat.seat_number,
        category_name: seat.category_name,
        seat: `${seat.block_name} Row ${seat.row_number} Seat ${seat.seat_number}`,
        category: seat.category_name
      };
    });
  }

  const tickets = [];
  for (const seat of seats) {
    const ticketId = generateTicketId(seat.seat_id);
    const ticketData = {
      ticketId,
      bookingReference: details.booking_reference,
      match: `${details.team_a} vs ${details.team_b}`,
      date: details.match_date,
      time: details.match_time,
      stadium: details.stadium_name,
      city: details.city,
      section: seat.block_name,
      row: seat.row_number,
      seat: seat.seat_number,
      category: seat.category_name,
      owner: `${firstName} ${lastName}`
    };

    const qrCode = await QRCode.toDataURL(JSON.stringify(ticketData));

    const [ticketResult] = await db.execute(
      'INSERT INTO tickets (booking_id, ticket_id, qr_code, status) VALUES (?, ?, ?, ?)',
      [bookingId, ticketId, qrCode, 'paid']
    );

    tickets.push({
      id: ticketResult.insertId,
      ticket_id: ticketId,
      qr_code: qrCode,
      block_name: seat.block_name,
      row_number: seat.row_number,
      seat_number: seat.seat_number,
      category_name: seat.category_name,
      seat: `${seat.block_name} Row ${seat.row_number} Seat ${seat.seat_number}`,
      category: seat.category_name
    });
  }

  return tickets;
}

async function sendConfirmationEmail(bookingId, emailType = 'payment_confirmation', forceResend = false) {
  const [users] = await db.execute(`
    SELECT u.email, u.first_name, u.last_name
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    WHERE b.id = ?
  `, [bookingId]);

  if (users.length === 0) {
    throw new Error('User not found for booking');
  }

  const user = users[0];
  const email = user.email;

  if (!forceResend && emailType === 'payment_confirmation') {
    const alreadySent = await hasConfirmationEmailBeenSent(bookingId);
    if (alreadySent) {
      return { success: true, skipped: true, message: 'Confirmation email already sent' };
    }
  }

  const [bookingDetails] = await db.execute(`
    SELECT b.*, m.team_a, m.team_b, m.match_date, m.match_time, m.stage,
           s.name as stadium_name, s.city, s.country
    FROM bookings b
    JOIN matches m ON b.match_id = m.id
    JOIN stadiums s ON m.stadium_id = s.id
    WHERE b.id = ?
  `, [bookingId]);

  if (bookingDetails.length === 0) {
    throw new Error('Booking not found');
  }
  const details = bookingDetails[0];

  const tickets = await generateTicketsForBooking(bookingId, user.first_name, user.last_name);

  const [logResult] = await db.execute(
    `INSERT INTO email_logs (booking_id, email_type, recipient_email, status)
     VALUES (?, ?, ?, 'pending')`,
    [bookingId, emailType, email]
  );
  const emailLogId = logResult.insertId;

  try {
    const result = await sendPaymentConfirmationEmail(
      email,
      { first_name: user.first_name, last_name: user.last_name },
      details,
      tickets
    );

    if (result.success) {
      await db.execute(
        `UPDATE email_logs SET status = 'sent', message_id = ?, sent_at = NOW() WHERE id = ?`,
        [result.messageId || null, emailLogId]
      );
      return { success: true, messageId: result.messageId, email };
    }

    await db.execute(
      `UPDATE email_logs SET status = 'failed', error_message = ? WHERE id = ?`,
      [result.error || 'Unknown error', emailLogId]
    );
    return { success: false, error: result.error, email };
  } catch (error) {
    await db.execute(
      `UPDATE email_logs SET status = 'failed', error_message = ? WHERE id = ?`,
      [error.message, emailLogId]
    );
    return { success: false, error: error.message, email };
  }
}

async function processPaymentConfirmation(bookingId, options = {}) {
  const { forceResend = false, emailType = 'payment_confirmation' } = options;

  const [bookings] = await db.execute(
    'SELECT * FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (bookings.length === 0) {
    throw new Error('Booking not found');
  }

  const booking = bookings[0];

  if (!booking.booking_reference) {
    const bookingReference = generateBookingReference();
    await db.execute(
      'UPDATE bookings SET booking_reference = ? WHERE id = ?',
      [bookingReference, bookingId]
    );
    booking.booking_reference = bookingReference;
  }

  if (booking.status !== 'confirmed') {
    await db.execute(
      'UPDATE bookings SET status = ? WHERE id = ?',
      ['confirmed', bookingId]
    );
  }

  const [users] = await db.execute(
    'SELECT first_name, last_name FROM users WHERE id = ?',
    [booking.user_id]
  );
  const user = users[0] || { first_name: 'Guest', last_name: 'User' };

  const tickets = await generateTicketsForBooking(bookingId, user.first_name, user.last_name);

  const emailResult = await sendConfirmationEmail(bookingId, emailType, forceResend);

  return {
    booking_id: bookingId,
    booking_reference: booking.booking_reference,
    tickets: tickets.map((t) => ({
      ticket_id: t.ticket_id,
      section: t.block_name,
      row: t.row_number,
      seat: t.seat_number
    })),
    email: emailResult
  };
}

module.exports = {
  processPaymentConfirmation,
  sendConfirmationEmail,
  generateTicketsForBooking,
  hasConfirmationEmailBeenSent
};
