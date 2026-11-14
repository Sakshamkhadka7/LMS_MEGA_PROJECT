const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (err instanceof SyntaxError && "body" in err ? 400 : 500);
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};

export default errorHandler;
