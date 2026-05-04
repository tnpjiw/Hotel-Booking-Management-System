const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = err.status || "error";

  res.status(statusCode).json({
    success: false,
    status,
    message: err.message || "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
  });
};

export default errorHandler;
