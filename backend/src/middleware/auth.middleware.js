import "dotenv/config";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import * as authModel from "../models/auth.model.js";

export const authMiddleware = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next(new AppError("ไม่พบ Token", 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = await authModel.findById(decoded.id);

    if (!currentUser) {
      return next(new AppError("ไม่พบผู้ใช้งาน", 401));
    }

    req.user = currentUser;
    next();
  } catch {
    return next(new AppError("Token ไม่ถูกต้อง", 401));
  }
};

export const optionalAuthMiddleware = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = await authModel.findById(decoded.id);
    req.user = currentUser || null;
  } catch {
    req.user = null;
  }

  next();
};
