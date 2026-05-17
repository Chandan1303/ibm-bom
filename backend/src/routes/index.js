const express = require('express');
const router = express.Router();

// Import route modules
const uploadRoutes = require('./upload');
const repositoryRoutes = require('./repository');
const analysisRoutes = require('./analysis');
const documentationRoutes = require('./documentation');
const githubRoutes = require('./github');
const chatRoutes = require('./chat');

// Mount routes
router.use('/upload', uploadRoutes);
router.use('/repository', repositoryRoutes);
router.use('/analyze', analysisRoutes);
router.use('/generate', documentationRoutes);
router.use('/explain', require('./explanation'));
router.use('/github', githubRoutes);
router.use('/chat', chatRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    service: 'RepoMind AI API',
    version: '1.0.0',
    endpoints: {
      upload: '/api/upload',
      github: '/api/github/fetch',
      repository: '/api/repository/:id',
      analyze: '/api/analyze/:id',
      explain: '/api/explain/file',
      documentation: '/api/generate/documentation/:id'
    }
  });
});

module.exports = router;

// Made with Bob
