/**
 * 404 Not Found Middleware
 * Handles requests to undefined API endpoints cleanly with JSON.
 */

function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { notFound };
