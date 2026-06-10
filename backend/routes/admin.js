const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { adminAuth } = require('../middleware/auth');

// Dashboard statistics
router.get('/stats', adminAuth, async (req, res) => {
  try {
    // Total tickets sold
    const [totalSold] = await db.execute(`
      SELECT COUNT(DISTINCT bs.id) as total
      FROM booking_seats bs
      JOIN bookings b ON bs.booking_id = b.id
      WHERE b.status = 'confirmed'
    `);

    // Total revenue
    const [revenue] = await db.execute(`
      SELECT SUM(b.total_amount) as total
      FROM bookings b
      WHERE b.status = 'confirmed'
    `);

    // Revenue by match
    const [revenueByMatch] = await db.execute(`
      SELECT m.id, m.team_a, m.team_b, m.match_date, SUM(b.total_amount) as revenue
      FROM bookings b
      JOIN matches m ON b.match_id = m.id
      WHERE b.status = 'confirmed'
      GROUP BY m.id
      ORDER BY revenue DESC
    `);

    // Revenue by stadium
    const [revenueByStadium] = await db.execute(`
      SELECT s.id, s.name, s.city, SUM(b.total_amount) as revenue
      FROM bookings b
      JOIN matches m ON b.match_id = m.id
      JOIN stadiums s ON m.stadium_id = s.id
      WHERE b.status = 'confirmed'
      GROUP BY s.id
      ORDER BY revenue DESC
    `);

    // Occupancy rate
    const [occupancy] = await db.execute(`
      SELECT 
        m.id,
        m.team_a,
        m.team_b,
        s.capacity,
        COUNT(DISTINCT bs.seat_id) as sold,
        ROUND((COUNT(DISTINCT bs.seat_id) * 1.0 / s.capacity) * 100, 2) as occupancy_rate
      FROM matches m
      JOIN stadiums s ON m.stadium_id = s.id
      LEFT JOIN bookings b ON b.match_id = m.id AND b.status = 'confirmed'
      LEFT JOIN booking_seats bs ON b.id = bs.booking_id
      GROUP BY m.id
      ORDER BY m.match_date
    `);

    // User statistics
    const [userStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'fan' THEN 1 ELSE 0 END) as fans,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins
      FROM users
    `);

    // Booking statistics
    const [bookingStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_bookings,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
      FROM bookings
    `);

    // Remaining seats by match
    const [remainingSeats] = await db.execute(`
      SELECT 
        m.id,
        m.team_a,
        m.team_b,
        m.match_date,
        s.capacity,
        s.capacity - COUNT(DISTINCT bs.seat_id) as remaining
      FROM matches m
      JOIN stadiums s ON m.stadium_id = s.id
      LEFT JOIN bookings b ON b.match_id = m.id AND b.status = 'confirmed'
      LEFT JOIN booking_seats bs ON b.id = bs.booking_id
      GROUP BY m.id
      ORDER BY m.match_date
    `);

    res.json({
      success: true,
      stats: {
        totalTicketsSold: totalSold[0].total || 0,
        totalRevenue: revenue[0].total || 0,
        revenueByMatch,
        revenueByStadium,
        occupancy,
        userStats: userStats[0],
        bookingStats: bookingStats[0],
        remainingSeats
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all users (admin only)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT id, email, first_name, last_name, role, created_at
      FROM users
      ORDER BY created_at DESC
    `);
    res.json({ success: true, users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all bookings (admin only)
router.get('/bookings', adminAuth, async (req, res) => {
  try {
    const [bookings] = await db.execute(`
      SELECT b.*, u.email, u.first_name, u.last_name, m.team_a, m.team_b, m.match_date
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN matches m ON b.match_id = m.id
      ORDER BY b.created_at DESC
    `);
    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user role (admin only)
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const { first_name, last_name, role } = req.body;
    await db.execute(
      'UPDATE users SET first_name = ?, last_name = ?, role = ? WHERE id = ?',
      [first_name, last_name, role, req.params.id]
    );
    res.json({ success: true, message: 'User updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete user (admin only)
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    await db.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all tickets (admin only)
router.get('/tickets', adminAuth, async (req, res) => {
  try {
    const [tickets] = await db.execute(`
      SELECT t.*, b.user_id, b.match_id, b.total_amount,
             u.email, u.first_name, u.last_name,
             m.team_a, m.team_b, m.match_date,
             s.name as stadium_name
      FROM tickets t
      JOIN bookings b ON t.booking_id = b.id
      JOIN users u ON b.user_id = u.id
      JOIN matches m ON b.match_id = m.id
      JOIN stadiums s ON m.stadium_id = s.id
      ORDER BY t.issued_at DESC
    `);
    res.json({ success: true, tickets });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Cancel ticket (admin only)
router.put('/tickets/:id/cancel', adminAuth, async (req, res) => {
  try {
    await db.execute("UPDATE tickets SET status = 'cancelled' WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: 'Ticket cancelled' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
