import * as authModel from "../models/auth.model.js";
import AppError from "./../utils/AppError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";

const DUMMY_PASSWORD_HASH = bcrypt.hashSync("portfolio-security-dummy-password", 10);

export const login = async (email, password) => {
  const user = await authModel.findByEmail(email);

  const passwordHash = user?.password_hash || DUMMY_PASSWORD_HASH;
  const isMatch = await bcrypt.compare(password, passwordHash);

  if (!user || !isMatch) {
    throw new AppError("อีเมลหรือรหัสผ่านไม่ถูกต้อง", 401);
  }

  const payload = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    phone: user.phone,
    role: user.role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

  return {
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};
