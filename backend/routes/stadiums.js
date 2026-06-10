const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { adminAuth } = require('../middleware/auth');

// Get all stadiums
router.get('/', async (req, res) => {
  try {
    const [stadiums] = await db.execute(
      'SELECT * FROM stadiums ORDER BY name'
    );
    res.json({ success: true, stadiums });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get stadium by ID
router.get('/:id', async (req, res) => {
  try {
    const [stadiums] = await db.execute(
      'SELECT * FROM stadiums WHERE id = ?',
      [req.params.id]
    );

    if (stadiums.length === 0) {
      return res.status(404).json({ success: false, message: 'Stadium not found' });
    }

    // Get sections
    const [sections] = await db.execute(
      'SELECT * FROM stadium_sections WHERE stadium_id = ?',
      [req.params.id]
    );

    res.json({ success: true, stadium: { ...stadiums[0], sections } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create stadium (admin only)
router.post('/', adminAuth, [
  body('name').trim().notEmpty(),
  body('city').trim().notEmpty(),
  body('country').trim().notEmpty(),
  body('capacity').isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, city, country, capacity, map_data } = req.body;

    const [result] = await db.execute(
      'INSERT INTO stadiums (name, city, country, capacity, map_data) VALUES (?, ?, ?, ?, ?)',
      [name, city, country, capacity, JSON.stringify(map_data || {})]
    );

    // Create default sections
    const defaultSections = [
      { name: 'North Stand (Tribune Nord)', description: 'North stand' },
      { name: 'South Stand (Tribune Sud)', description: 'South stand' },
      { name: 'East Stand (Tribune Est)', description: 'East stand' },
      { name: 'West Stand (Tribune Ouest)', description: 'West stand' },
      { name: 'VIP Area', description: 'VIP seating area' },
      { name: 'Hospitality Area', description: 'Hospitality seating' },
      { name: 'Accessibility Area', description: 'Wheelchair accessible seating' }
    ];

    for (const section of defaultSections) {
      await db.execute(
        'INSERT INTO stadium_sections (stadium_id, name, description) VALUES (?, ?, ?)',
        [result.insertId, section.name, section.description]
      );
    }

    res.status(201).json({ success: true, message: 'Stadium created', id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update stadium (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { name, city, country, capacity, map_data } = req.body;

    await db.execute(
      'UPDATE stadiums SET name = ?, city = ?, country = ?, capacity = ?, map_data = ? WHERE id = ?',
      [name, city, country, capacity, JSON.stringify(map_data || {}), req.params.id]
    );

    res.json({ success: true, message: 'Stadium updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete stadium (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await db.execute('DELETE FROM stadiums WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Stadium deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
