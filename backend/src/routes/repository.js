const express = require('express');
const router = express.Router();
const { getInsights } = require('../controllers/analysisController');

/**
 * GET /api/repository/:id/insights
 * Get repository insights and analysis
 */
router.get('/:id/insights', getInsights);

module.exports = router;

// Made with Bob
