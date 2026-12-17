/**
 * Handles unmatched routes with a structured 404 JSON response.
 */
export const notFoundHandler = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global Express 5 error-handling middleware (4 arguments required).
 * Translates Mongoose and JWT errors into clean JSON responses and hides
 * stack traces in production.
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode =
    err.statusCode && err.statusCode >= 400
      ? err.statusCode
      : res.statusCode >= 400
        ? res.statusCode
        : 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.entries(err.errors || {}).reduce((acc, [key, val]) => {
      acc[key] = val.message;
      return acc;
    }, {});
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"}: ${err.value}`;
    errors = undefined;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldLabel = duplicateFields.length
      ? duplicateFields.join(", ")
      : "field";
    message = `Duplicate value for ${fieldLabel}.`;
    errors = undefined;
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
    errors = undefined;
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
    errors = undefined;
  }

  const payload = { message };

  if (errors && typeof errors === "object" && Object.keys(errors).length > 0) {
    payload.errors = errors;
  }

  if (process.env.NODE_ENV !== "production" && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};
