const express = require('express');
const router = express.Router();
const { analyzeRepository } = require('../controllers/analysisController');

/**
 * POST /api/analyze/:id
 * Analyze repository with IBM Bob
 */
router.post('/:id', analyzeRepository);

module.exports = router;

// Made with Bob
