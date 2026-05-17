const express = require('express');
const router = express.Router();
const { chatWithRepo, getChatSuggestions } = require('../controllers/chatController');

/**
 * POST /api/chat
 * Chat with IBM watsonx about the repository
 */
router.post('/', chatWithRepo);

/**
 * GET /api/chat/suggestions/:id
 * Get suggested questions for a repository
 */
router.get('/suggestions/:id', getChatSuggestions);

module.exports = router;

// Made with Bob
