const express = require('express');
const router = express.Router();
const { upload, uploadRepository } = require('../controllers/uploadController');

/**
 * POST /api/upload
 * Upload repository ZIP file
 */
router.post('/', upload.single('file'), uploadRepository);

module.exports = router;

// Made with Bob
