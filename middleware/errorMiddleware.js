/**
 * Centralized Error Handling Middleware
 * Formats all API errors consistently as JSON without exposing sensitive internals.
 */

const { notFound } = require('./notFoundMiddleware');

/**
 * Global Express error-handling middleware.
 */
function errorHandler(err, req, res, _next) {
  // 1. Malformed JSON in request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON syntax in request body. Please check your payload format.',
    });
  }

  // 2. Request payload exceeds size limit
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large. Maximum allowed payload size is 10KB.',
    });
  }

  // 3. Invalid MongoDB ObjectId (Mongoose CastError)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path || 'ID'}. Please provide a valid identifier.`,
    });
  }

  // 4. Duplicate key error (MongoDB error code 11000)
  if (err.code === 11000) {
    const duplicateFields = err.keyPattern
      ? Object.keys(err.keyPattern)
      : err.keyValue
        ? Object.keys(err.keyValue)
        : [];

    if (duplicateFields.includes('email')) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email address already exists',
      });
    }

    if (duplicateFields.includes('rollNumber')) {
      return res.status(409).json({
        success: false,
        message: 'A student with this roll number already exists',
      });
    }

    return res.status(409).json({
      success: false,
      message: 'Duplicate record detected. A unique field value already exists.',
    });
  }

  // 5. Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    const errors = Object.values(err.errors).map((validationErr) => ({
      field: validationErr.path,
      message: validationErr.message,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0] ? errors[0].message : 'Validation failed',
      errors,
    });
  }

  // 6. MongoDB connection / network errors
  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoTimeoutError'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database service temporarily unavailable. Please try again later.',
    });
  }

  // 7. CORS origin rejection
  if (err.message && err.message.startsWith('CORS policy:')) {
    return res.status(403).json({
      success: false,
      message: 'Origin is not permitted by CORS policy.',
    });
  }

  // 8. Custom application errors with explicit statusCode
  if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message || 'Bad Request',
    });
  }

  // 9. Unexpected server errors (log internally, never leak stack traces or secrets)
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Server Error] ${req.method} ${req.originalUrl}: ${err.message}`);
  }

  return res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
}

module.exports = {
  notFound,
  errorHandler,
};
