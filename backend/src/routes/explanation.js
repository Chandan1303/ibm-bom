const express = require('express');
const router = express.Router();
const { explainFile } = require('../controllers/explanationController');

/**
 * POST /api/explain/file
 * Explain a specific file using IBM Bob
 */
router.post('/file', explainFile);

module.exports = router;

// Made with Bob
