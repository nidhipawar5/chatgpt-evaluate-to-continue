const errorHandler = (err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({
    error: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
  });
};

module.exports = errorHandler;
