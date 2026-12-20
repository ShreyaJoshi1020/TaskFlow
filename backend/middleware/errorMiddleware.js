// Error handling middleware for TaskFlow backend

// 404 handler for unknown routes
const notFound = (req, res, next) => {
  res.status(404).json({ message: 'Route not found' });
};

// Global error handler
const globalError = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
};

module.exports = { notFound, globalError };