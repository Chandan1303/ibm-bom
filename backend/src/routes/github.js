const express = require('express');
const router = express.Router();
const { fetchGithubRepository } = require('../controllers/githubController');

/**
 * POST /api/github/fetch
 * Fetch and analyze a GitHub repository
 */
router.post('/fetch', fetchGithubRepository);

module.exports = router;

// Made with Bob