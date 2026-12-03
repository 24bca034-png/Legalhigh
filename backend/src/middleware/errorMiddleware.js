const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  const details = err.details || null;

  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'Duplicate record violates unique constraint.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid foreign key reference.';
  }

  const response = { success: false, message };
  if (details) response.errors = details;

  res.status(statusCode).json(response);
};

module.exports = { notFoundHandler, errorHandler };
