/**
 * Configuration settings for the application
 */

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Upload settings
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024, // 100MB
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    allowedExtensions: ['.zip']
  },
  
  // Cache settings
  cache: {
    ttl: parseInt(process.env.CACHE_TTL) || 3600000 // 1 hour
  },
  
  // CORS settings
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  },
  
  // IBM Bob settings
  ibmBob: {
    apiKey: process.env.IBM_BOB_API_KEY,
    apiUrl: process.env.IBM_BOB_API_URL
  }
};

// Made with Bob