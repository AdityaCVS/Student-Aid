/**
 * middleware/errorHandler.js
 *
 * Global Express error handling middleware.
 * Must be the LAST middleware registered in index.js (after all routes).
 * Any route that calls next(error) will land here.
 *
 * Returns a consistent JSON error response so the frontend always gets
 * a predictable error shape: { success: false, error: "message" }
 */

function errorHandler(err, req, res, next) {
  // Log the full error stack in development for debugging
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ Error:', err.stack)
  }

  // Use the error's status code, or default to 500 Internal Server Error
  const statusCode = err.statusCode || err.status || 500

  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error',
    // Only include stack trace in development
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}

module.exports = { errorHandler }
