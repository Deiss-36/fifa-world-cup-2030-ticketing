const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all teams
router.get('/', async (req, res) => {
  try {
    const [teams] = await db.execute('SELECT * FROM teams ORDER BY team_name ASC');
    res.json({
      success: true,
      teams,
      count: teams.length
    });
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teams',
      error: error.message
    });
  }
});

// Get team by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [teams] = await db.execute('SELECT * FROM teams WHERE id = ?', [id]);
    
    if (teams.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    res.json({
      success: true,
      team: teams[0]
    });
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching team',
      error: error.message
    });
  }
});

// Get team by code
router.get('/code/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const [teams] = await db.execute('SELECT * FROM teams WHERE team_code = ?', [code.toUpperCase()]);
    
    if (teams.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    res.json({
      success: true,
      team: teams[0]
    });
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching team',
      error: error.message
    });
  }
});

// Search teams
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const searchTerm = `%${query}%`;
    
    const [teams] = await db.execute(
      'SELECT * FROM teams WHERE team_name LIKE ? OR country LIKE ? OR team_code LIKE ? ORDER BY team_name ASC',
      [searchTerm, searchTerm, searchTerm.toUpperCase()]
    );

    res.json({
      success: true,
      teams,
      count: teams.length
    });
  } catch (error) {
    console.error('Error searching teams:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching teams',
      error: error.message
    });
  }
});

module.exports = router;
