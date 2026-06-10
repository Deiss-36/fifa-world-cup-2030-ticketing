const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');
const { generateTicketsForBooking } = require('../utils/paymentConfirmation');

// Generate ticket for booking
router.post('/generate/:bookingId', auth, async (req, res) => {
  try {
    const [bookings] = await db.execute(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [req.params.bookingId, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const booking = bookings[0];

    // Check if tickets already exist
    const [existingTickets] = await db.execute(
      'SELECT * FROM tickets WHERE booking_id = ?',
      [req.params.bookingId]
    );

    if (existingTickets.length > 0) {
      return res.json({ success: true, tickets: existingTickets });
    }

    const [users] = await db.execute(
      'SELECT first_name, last_name FROM users WHERE id = ?',
      [req.user.id]
    );
    const user = users[0] || { first_name: 'Guest', last_name: 'User' };

    const tickets = await generateTicketsForBooking(
      req.params.bookingId,
      user.first_name,
      user.last_name
    );

    res.json({ success: true, tickets });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get tickets for booking
router.get('/booking/:bookingId', auth, async (req, res) => {
  try {
    const [tickets] = await db.execute(`
      SELECT t.*, b.match_id
      FROM tickets t
      JOIN bookings b ON t.booking_id = b.id
      WHERE t.booking_id = ? AND b.user_id = ?
    `, [req.params.bookingId, req.user.id]);

    res.json({ success: true, tickets });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Validate ticket (for stadium entry)
router.post('/validate/:ticketId', async (req, res) => {
  try {
    const [tickets] = await db.execute(
      'SELECT * FROM tickets WHERE ticket_id = ?',
      [req.params.ticketId]
    );

    if (tickets.length === 0) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const ticket = tickets[0];

    if (ticket.status === 'used') {
      return res.status(400).json({ success: false, message: 'Ticket already used' });
    }

    if (ticket.status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Ticket not paid' });
    }

    // Mark as used
    await db.execute(
      'UPDATE tickets SET status = ? WHERE id = ?',
      ['used', ticket.id]
    );

    res.json({ success: true, message: 'Ticket validated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
