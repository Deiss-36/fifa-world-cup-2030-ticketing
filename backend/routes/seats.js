const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { adminAuth } = require('../middleware/auth');

// GET /api/seats/stadium/:stadiumId/stats — get seat statistics for a stadium
router.get('/stadium/:stadiumId/stats', async (req, res) => {
  try {
    const [stats] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available,
        SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) as reserved,
        SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) as sold
      FROM seats
      WHERE stadium_id = ?
    `, [req.params.stadiumId]);

    res.json({ success: true, ...stats[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/seats/match/:matchId/sections — summary per section
router.get('/match/:matchId/sections', async (req, res) => {
  try {
    const [sections] = await db.execute(`
      SELECT 
        ss.id as section_id,
        ss.name as section_name,
        COUNT(s.id) as total_seats,
        SUM(CASE WHEN s.status = 'available' THEN 1 ELSE 0 END) as available_seats,
        SUM(CASE WHEN s.status != 'available' THEN 1 ELSE 0 END) as reserved_seats,
        MIN(mp.price) as min_price,
        MAX(mp.price) as max_price,
        MAX(CASE WHEN s.is_accessible = 1 THEN 1 ELSE 0 END) as has_accessible,
        MAX(CASE WHEN sc.name = 'VIP' THEN 1 ELSE 0 END) as is_vip
      FROM stadium_sections ss
      JOIN seats s ON s.section_id = ss.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      LEFT JOIN match_pricing mp ON mp.category_id = s.category_id AND mp.match_id = ?
      WHERE ss.stadium_id = (SELECT stadium_id FROM matches WHERE id = ?)
      GROUP BY ss.id, ss.name
      ORDER BY ss.name
    `, [req.params.matchId, req.params.matchId]);

    res.json({ success: true, sections });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/seats/match/:matchId/section/:sectionId/rows — summary per row
router.get('/match/:matchId/section/:sectionId/rows', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        s.row_number,
        s.block_name,
        COUNT(s.id) as total_seats,
        SUM(CASE WHEN s.status = 'available' THEN 1 ELSE 0 END) as available_seats,
        SUM(CASE WHEN s.status != 'available' THEN 1 ELSE 0 END) as reserved_seats,
        MIN(mp.price) as min_price
      FROM seats s
      LEFT JOIN match_pricing mp ON mp.category_id = s.category_id AND mp.match_id = ?
      WHERE s.section_id = ?
      GROUP BY s.row_number, s.block_name
      ORDER BY s.row_number
    `, [req.params.matchId, req.params.sectionId]);

    res.json({ success: true, rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/seats/match/:matchId/section/:sectionId/row/:rowNum — all seats in that row
router.get('/match/:matchId/section/:sectionId/row/:rowNum', async (req, res) => {
  try {
    const { blockName } = req.query;
    let query = `
      SELECT 
        s.*,
        ss.name as section_name,
        sc.name as category_name,
        mp.price
      FROM seats s
      LEFT JOIN stadium_sections ss ON s.section_id = ss.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      LEFT JOIN match_pricing mp ON mp.category_id = s.category_id AND mp.match_id = ?
      WHERE s.section_id = ? AND s.row_number = ?
    `;

    const params = [req.params.matchId, req.params.sectionId, req.params.rowNum];

    if (blockName) {
      query += ' AND s.block_name = ?';
      params.push(blockName);
    }

    query += ' ORDER BY s.seat_number';

    const [seats] = await db.execute(query, params);

    res.json({ success: true, seats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/seats/match/:matchId — all seats for match
router.get('/match/:matchId', async (req, res) => {
  try {
    const { accessibleOnly } = req.query;
    
    let query = `
      SELECT s.*, ss.name as section_name, sc.name as category_name 
      FROM seats s
      LEFT JOIN stadium_sections ss ON s.section_id = ss.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      WHERE s.stadium_id = (SELECT stadium_id FROM matches WHERE id = ?)
    `;
    
    const params = [req.params.matchId];
    
    if (accessibleOnly === 'true') {
      query += ' AND s.is_accessible = true';
    }
    
    query += ' ORDER BY ss.name, s.block_name, s.row_number, s.seat_number';
    
    const [seats] = await db.execute(query, params);
    res.json({ success: true, seats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/seats/match/:matchId/available
router.get('/match/:matchId/available', async (req, res) => {
  try {
    const { sectionId, categoryId, accessibleOnly } = req.query;
    
    let query = `
      SELECT s.*, ss.name as section_name, sc.name as category_name, mp.price
      FROM seats s
      LEFT JOIN stadium_sections ss ON s.section_id = ss.id
      LEFT JOIN seat_categories sc ON s.category_id = sc.id
      LEFT JOIN match_pricing mp ON mp.category_id = s.category_id AND mp.match_id = ?
      WHERE s.stadium_id = (SELECT stadium_id FROM matches WHERE id = ?)
      AND s.status = 'available'
    `;
    
    const params = [req.params.matchId, req.params.matchId];
    
    if (sectionId) {
      query += ' AND s.section_id = ?';
      params.push(sectionId);
    }
    
    if (categoryId) {
      query += ' AND s.category_id = ?';
      params.push(categoryId);
    }
    
    if (accessibleOnly === 'true') {
      query += ' AND s.is_accessible = true';
    }
    
    query += ' ORDER BY ss.name, s.block_name, s.row_number, s.seat_number';
    
    const [seats] = await db.execute(query, params);
    res.json({ success: true, seats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/seats/generate/:stadiumId — admin only
router.post('/generate/:stadiumId', adminAuth, async (req, res) => {
  try {
    const { sections } = req.body;
    await db.execute('DELETE FROM seats WHERE stadium_id = ?', [req.params.stadiumId]);
    
    for (const section of sections) {
      const { sectionId, blocks, rowsPerBlock, seatsPerRow, categoryId, isAccessible } = section;
      
      for (let block = 1; block <= blocks; block++) {
        for (let row = 1; row <= rowsPerBlock; row++) {
          for (let seat = 1; seat <= seatsPerRow; seat++) {
            await db.execute(
              `INSERT INTO seats (stadium_id, section_id, block_name, row_number, seat_number, category_id, is_accessible, status) 
               VALUES (?, ?, ?, ?, ?, ?, ?, 'available')`,
              [req.params.stadiumId, sectionId, `Block ${String.fromCharCode(64 + block)}`, row, seat, categoryId, isAccessible || false]
            );
          }
        }
      }
    }
    
    res.json({ success: true, message: 'Seats generated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/seats/:id/status — admin only
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['available', 'reserved', 'sold'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    
    await db.execute('UPDATE seats SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Seat status updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
