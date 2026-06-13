function notFound(req, res, next) {
  const error = new Error(`Not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  const payload = {
    status: "fail",
    message: err.message || "Server error",
  };

  if (err.name === "ValidationError") {
    payload.message = Object.values(err.errors).map((e) => e.message).join(". ");
  }

  if (err.code === 11000) {
    payload.message = "Duplicate field value";
  }

  if (process.env.NODE_ENV === "development") {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
