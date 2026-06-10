const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const { createBookingWithPayment } = require('../utils/paymentProcessor');
const { processPaymentConfirmation, sendConfirmationEmail } = require('../utils/paymentConfirmation');

// Create booking with payment (authenticated)
router.post('/', auth, [
  body('match_id').isInt(),
  body('seat_ids').isArray(),
  body('payment_method').optional().isIn(['card', 'paypal', 'wallet']),
  body('total_amount').optional().isFloat({ min: 0 })
], async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      match_id,
      seat_ids,
      payment_method = 'card',
      card_data,
      total_amount
    } = req.body;

    const result = await createBookingWithPayment({
      connection,
      userId: req.user.id,
      matchId: match_id,
      seatIds: seat_ids,
      paymentMethod: payment_method,
      cardData: card_data,
      totalAmount: total_amount
    });

    await connection.commit();

    const confirmation = await processPaymentConfirmation(result.bookingId);

    res.status(201).json({
      success: true,
      message: 'Payment completed successfully. Your ticket has been sent to your email.',
      booking_id: result.bookingId,
      booking_reference: result.bookingReference,
      total_amount: result.totalAmount,
      payment_reference: result.payment.payment_reference,
      tickets: confirmation.tickets,
      email_sent: confirmation.email?.success && !confirmation.email?.skipped
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(400).json({ success: false, message: error.message || 'Payment failed' });
  } finally {
    connection.release();
  }
});

// Create guest booking with payment
router.post('/guest', [
  body('match_id').isInt(),
  body('seat_ids').isArray(),
  body('email').isEmail(),
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  body('payment_method').optional().isIn(['card', 'paypal', 'wallet']),
  body('total_amount').optional().isFloat({ min: 0 })
], async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await connection.rollback();
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      match_id,
      seat_ids,
      email,
      first_name,
      last_name,
      payment_method = 'card',
      card_data,
      total_amount
    } = req.body;

    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    let user_id;
    if (existingUsers.length > 0) {
      user_id = existingUsers[0].id;
    } else {
      const randomPassword = Math.random().toString(36).substring(2, 12);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      const [userResult] = await connection.execute(
        'INSERT INTO users (email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)',
        [email, hashedPassword, first_name, last_name, 'fan']
      );
      user_id = userResult.insertId;
    }

    const result = await createBookingWithPayment({
      connection,
      userId: user_id,
      matchId: match_id,
      seatIds: seat_ids,
      paymentMethod: payment_method,
      cardData: card_data,
      totalAmount: total_amount
    });

    await connection.commit();

    const confirmation = await processPaymentConfirmation(result.bookingId);

    res.status(201).json({
      success: true,
      message: 'Payment completed successfully. Your ticket has been sent to your email.',
      booking_id: result.bookingId,
      booking_reference: result.bookingReference,
      total_amount: result.totalAmount,
      payment_reference: result.payment.payment_reference,
      tickets: confirmation.tickets,
      email_sent: confirmation.email?.success && !confirmation.email?.skipped
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(400).json({ success: false, message: error.message || 'Payment failed' });
  } finally {
    connection.release();
  }
});

// Resend ticket email
router.post('/:id/resend-ticket', auth, async (req, res) => {
  try {
    const [bookings] = await db.execute(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (bookings[0].status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Tickets can only be resent for confirmed bookings' });
    }

    const emailResult = await sendConfirmationEmail(
      req.params.id,
      'ticket_resend',
      true
    );

    if (emailResult.success) {
      return res.json({
        success: true,
        message: 'Ticket email has been resent successfully.'
      });
    }

    res.status(500).json({
      success: false,
      message: emailResult.error || 'Failed to resend ticket email'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const [bookings] = await db.execute(`
      SELECT b.*, m.team_a, m.team_b, m.match_date, m.match_time, m.stage, s.name as stadium_name,
             p.payment_reference, p.payment_method, p.status as payment_status,
             (SELECT el.status FROM email_logs el
              WHERE el.booking_id = b.id AND el.email_type = 'payment_confirmation'
              ORDER BY el.created_at DESC LIMIT 1) as email_status
      FROM bookings b
      JOIN matches m ON b.match_id = m.id
      JOIN stadiums s ON m.stadium_id = s.id
      LEFT JOIN payments p ON p.booking_id = b.id AND p.status = 'completed'
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [req.user.id]);

    for (const booking of bookings) {
      const [bookingSeats] = await db.execute(`
        SELECT bs.*, s.block_name, s.row_number, s.seat_number, sc.name as category_name
        FROM booking_seats bs
        JOIN seats s ON bs.seat_id = s.id
        LEFT JOIN seat_categories sc ON s.category_id = sc.id
        WHERE bs.booking_id = ?
      `, [booking.id]);
      booking.seats = bookingSeats;

      const [tickets] = await db.execute(
        'SELECT ticket_id FROM tickets WHERE booking_id = ?',
        [booking.id]
      );
      booking.ticket_ids = tickets.map((t) => t.ticket_id);
    }

    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const [bookings] = await db.execute(`
      SELECT b.*, m.team_a, m.team_b, m.match_date, m.match_time, m.stage,
             s.name as stadium_name, s.city, s.country,
             p.payment_reference, p.payment_method, p.amount as amount_paid, p.paid_at
      FROM bookings b
      JOIN matches m ON b.match_id = m.id
      JOIN stadiums s ON m.stadium_id = s.id
      LEFT JOIN payments p ON p.booking_id = b.id AND p.status = 'completed'
      WHERE b.id = ? AND b.user_id = ?
    `, [req.params.id, req.user.id]);

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const [bookingSeats] = await db.execute(`
      SELECT bs.*, s.block_name, s.row_number, s.seat_number, sc.name as category_name
      FROM booking_seats bs
      JOIN seats s ON bs.seat_id = s.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      WHERE bs.booking_id = ?
    `, [req.params.id]);

    const [tickets] = await db.execute(
      'SELECT ticket_id, status FROM tickets WHERE booking_id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      booking: { ...bookings[0], seats: bookingSeats, tickets }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Cancel booking
router.put('/:id/cancel', auth, async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [bookings] = await connection.execute(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (bookings.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (bookings[0].status === 'cancelled') {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    await connection.execute(
      'UPDATE bookings SET status = ? WHERE id = ?',
      ['cancelled', req.params.id]
    );

    await connection.execute(
      'UPDATE tickets SET status = ? WHERE booking_id = ?',
      ['cancelled', req.params.id]
    );

    const [bookingSeats] = await connection.execute(
      'SELECT seat_id FROM booking_seats WHERE booking_id = ?',
      [req.params.id]
    );

    for (const seat of bookingSeats) {
      await connection.execute(
        'UPDATE seats SET status = ? WHERE id = ?',
        ['available', seat.seat_id]
      );
    }

    await connection.commit();
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    connection.release();
  }
});

// Update booking status (admin)
router.put('/:id/status', async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { status } = req.body;
    const [bookings] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (bookings.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    await connection.execute('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    if (status === 'cancelled') {
      await connection.execute('UPDATE tickets SET status = ? WHERE booking_id = ?', ['cancelled', req.params.id]);
      const [seats] = await connection.execute('SELECT seat_id FROM booking_seats WHERE booking_id = ?', [req.params.id]);
      for (const seat of seats) {
        await connection.execute('UPDATE seats SET status = ? WHERE id = ?', ['available', seat.seat_id]);
      }
    }
    await connection.commit();
    res.json({ success: true, message: `Booking ${status}` });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    connection.release();
  }
});

// Download PDF Tickets
router.get('/:id/pdf', auth, async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT email, first_name, last_name FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    const userDetails = users[0];

    const [bookingDetails] = await db.execute(`
      SELECT b.*, m.team_a, m.team_b, m.match_date, m.match_time, m.stage,
             s.name as stadium_name, s.city, s.country
      FROM bookings b
      JOIN matches m ON b.match_id = m.id
      JOIN stadiums s ON m.stadium_id = s.id
      WHERE b.id = ? AND b.user_id = ?
    `, [req.params.id, req.user.id]);

    if (bookingDetails.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const matchDetails = bookingDetails[0];

    const [seats] = await db.execute(`
      SELECT bs.*, s.block_name, s.row_number, s.seat_number, sc.name as category_name
      FROM booking_seats bs
      JOIN seats s ON bs.seat_id = s.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      WHERE bs.booking_id = ?
    `, [req.params.id]);

    const [tickets] = await db.execute('SELECT * FROM tickets WHERE booking_id = ?', [req.params.id]);

    const enhancedTickets = tickets.map((t, index) => {
      const seatInfo = seats[index] || {};
      return {
        ...t,
        block_name: seatInfo.block_name,
        row_number: seatInfo.row_number,
        seat_number: seatInfo.seat_number,
        category: seatInfo.category_name,
        seat: `${seatInfo.block_name} Row ${seatInfo.row_number} Seat ${seatInfo.seat_number}`
      };
    });

    const { generateTicketsPDF } = require('../utils/emailService');
    const pdfBuffer = await generateTicketsPDF(userDetails, matchDetails, enhancedTickets);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=FIFA_2030_Ticket_${matchDetails.booking_reference || req.params.id}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ success: false, message: 'Server error generating PDF' });
  }
});

module.exports = router;
