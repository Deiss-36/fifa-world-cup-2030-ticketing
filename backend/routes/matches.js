const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { adminAuth } = require('../middleware/auth');

// Get all matches
router.get('/', async (req, res) => {
  try {
    const [matches] = await db.execute(`
      SELECT m.*, s.name as stadium_name, s.city, s.country 
      FROM matches m 
      JOIN stadiums s ON m.stadium_id = s.id 
      ORDER BY m.match_date, m.match_time
    `);
    res.json({ success: true, matches });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get match by ID
router.get('/:id', async (req, res) => {
  try {
    const [matches] = await db.execute(`
      SELECT m.*, s.name as stadium_name, s.city, s.country, s.capacity 
      FROM matches m 
      JOIN stadiums s ON m.stadium_id = s.id 
      WHERE m.id = ?
    `, [req.params.id]);

    if (matches.length === 0) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }

    // Get pricing
    const [pricing] = await db.execute(`
      SELECT mp.*, sc.name as category_name 
      FROM match_pricing mp 
      JOIN seat_categories sc ON mp.category_id = sc.id 
      WHERE mp.match_id = ?
    `, [req.params.id]);

    res.json({ success: true, match: { ...matches[0], pricing } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create match (admin only)
router.post('/', adminAuth, [
  body('team_a').trim().notEmpty(),
  body('team_b').trim().notEmpty(),
  body('stadium_id').isInt(),
  body('match_date').isDate(),
  body('match_time').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('stage').isIn(['group_stage', 'round_of_16', 'quarter_finals', 'semi_finals', 'final'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { team_a, team_b, stadium_id, match_date, match_time, stage } = req.body;

    const [result] = await db.execute(
      'INSERT INTO matches (team_a, team_b, stadium_id, match_date, match_time, stage) VALUES (?, ?, ?, ?, ?, ?)',
      [team_a, team_b, stadium_id, match_date, match_time, stage]
    );

    // Set default pricing based on stage
    const stageMultipliers = {
      group_stage: 1.0,
      round_of_16: 1.5,
      quarter_finals: 2.0,
      semi_finals: 3.0,
      final: 5.0
    };

    const basePrices = {
      1: 150, // Category 1
      2: 100, // Category 2
      3: 50,  // Category 3
      4: 500  // VIP
    };

    const multiplier = stageMultipliers[stage];

    for (const [categoryId, basePrice] of Object.entries(basePrices)) {
      const price = basePrice * multiplier;
      await db.execute(
        'INSERT INTO match_pricing (match_id, category_id, price) VALUES (?, ?, ?)',
        [result.insertId, categoryId, price]
      );
    }

    res.status(201).json({ success: true, message: 'Match created', id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update match (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { team_a, team_b, stadium_id, match_date, match_time, stage } = req.body;

    await db.execute(
      'UPDATE matches SET team_a = ?, team_b = ?, stadium_id = ?, match_date = ?, match_time = ?, stage = ? WHERE id = ?',
      [team_a, team_b, stadium_id, match_date, match_time, stage, req.params.id]
    );

    res.json({ success: true, message: 'Match updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete match (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await db.execute('DELETE FROM matches WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Match deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
