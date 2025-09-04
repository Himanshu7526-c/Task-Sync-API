
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Use existing status or fallback to 500
  const statusCode = err.statusCode || res.statusCode || 500;

  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

module.exports = errorHandler;
