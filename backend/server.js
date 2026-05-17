const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const allowedOrigins = process.env.VERCEL_URL
  ? [`https://${process.env.VERCEL_URL}`, 'http://localhost:5173']
  : [process.env.CORS_ORIGIN || 'http://localhost:5173'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
const routes = require('./src/routes');
app.use('/api', routes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'RepoMind AI Backend'
  });
});

// Error handling middleware
const errorHandler = require('./src/middleware/errorHandler');
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found'
    }
  });
});

// Start server (only when not running on Vercel serverless)
if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log('=================================');
    console.log('🚀 RepoMind AI Backend Server');
    console.log('=================================');
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 API URL: http://localhost:${PORT}/api`);
    console.log('=================================');
  });

  process.on('SIGTERM', () => {
    server.close(() => console.log('HTTP server closed'));
  });

  process.on('SIGINT', () => {
    server.close(() => { console.log('HTTP server closed'); process.exit(0); });
  });
}

// Export for Vercel serverless
module.exports = app;

// Made with Bob
