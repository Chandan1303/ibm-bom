const express = require('express');
const router = express.Router();
const { generateDocumentation } = require('../controllers/documentationController');

/**
 * POST /api/generate/documentation/:id
 * Generate documentation for repository using IBM Bob
 */
router.post('/documentation/:id', generateDocumentation);

module.exports = router;

// Made with Bob
