/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let statusCode = err.statusCode || 500;
  let errorResponse = {
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected error occurred',
    }
  };

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    errorResponse.error.code = 'FILE_TOO_LARGE';
    errorResponse.error.message = 'File size exceeds the maximum limit of 100MB';
  }

  // Multer file type errors
  if (err.message === 'Only ZIP files are allowed') {
    statusCode = 400;
    errorResponse.error.code = 'INVALID_FILE_TYPE';
    errorResponse.error.message = err.message;
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorResponse.error.code = 'VALIDATION_ERROR';
  }

  // Add details in development mode
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.details = {
      stack: err.stack,
      raw: err
    };
  }

  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;

// Made with Bob
