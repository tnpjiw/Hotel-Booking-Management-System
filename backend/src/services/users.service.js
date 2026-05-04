import * as usersModel from "../models/users.model.js";
import AppError from "../utils/AppError.js";
import {
  validateCustomer,
  validatePasswordStrength,
} from "../validators/customers.validator.js";
import bcrypt from "bcrypt";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^0[0-9]{8,9}$/;

const normalizeOptionalString = (value) =>
  typeof value === "string" ? value.trim() : value;

const assertUserAccess = (actor, targetUserId) => {
  if (!actor) {
    throw new AppError("กรุณาเข้าสู่ระบบก่อนใช้งาน", 401);
  }

  if (actor.role === "admin") {
    return;
  }

  if (actor.id !== Number(targetUserId)) {
    throw new AppError("คุณไม่มีสิทธิ์เข้าถึงข้อมูลผู้ใช้นี้", 403);
  }
};

const validateUserPatch = (data) => {
  if ("full_name" in data) {
    if (typeof data.full_name !== "string" || !data.full_name.trim()) {
      throw new AppError("กรุณากรอกชื่อ-นามสกุล", 400);
    }
  }

  if ("email" in data) {
    if (typeof data.email !== "string" || !emailRegex.test(data.email.trim())) {
      throw new AppError("รูปแบบอีเมลไม่ถูกต้อง", 400);
    }
  }

  if ("phone" in data) {
    if (typeof data.phone !== "string" || !phoneRegex.test(data.phone.trim())) {
      throw new AppError("หมายเลขโทรศัพท์ไม่ถูกต้อง", 400);
    }
  }

  if ("password" in data) {
    validatePasswordStrength(data.password);
  }
};

export const getAllUsers = async () => {
  return await usersModel.findAll();
};

export const getUserById = async (id, actor) => {
  assertUserAccess(actor, id);

  const data = await usersModel.findById(id);

  if (!data) {
    throw new AppError("ไม่พบข้อมูลผู้ใช้", 404);
  }

  return data;
};

export const createUser = async (data, options = {}) => {
  const { actor = null, publicRegistration = false } = options;

  if (!publicRegistration && actor?.role !== "admin") {
    throw new AppError("คุณไม่มีสิทธิ์สร้างผู้ใช้งาน", 403);
  }

  validateCustomer(data);

  if (!data.password) {
    throw new AppError("กรุณาระบุรหัสผ่าน", 400);
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const newUser = {
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    password_hash: hashedPassword,
    role: publicRegistration
      ? "customer"
      : actor?.role === "admin"
        ? data.role || "customer"
        : "customer",
  };

  try {
    return await usersModel.createUser(newUser);
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("อีเมลนี้มีผู้ใช้แล้ว", 400);
    }
    throw err;
  }
};

export const updateUser = async (id, data, actor) => {
  assertUserAccess(actor, id);

  if ("password_hash" in data) {
    throw new AppError("ไม่สามารถแก้ไขข้อมูลรหัสผ่านโดยตรงได้", 400);
  }

  if (actor?.role !== "admin" && ("role" in data || "is_active" in data)) {
    throw new AppError("คุณไม่มีสิทธิ์แก้ไขสิทธิ์หรือสถานะบัญชี", 403);
  }

  validateUserPatch(data);

  const updatePayload = {};

  if ("full_name" in data) {
    updatePayload.full_name = normalizeOptionalString(data.full_name);
  }

  if ("email" in data) {
    updatePayload.email = normalizeOptionalString(data.email);
  }

  if ("phone" in data) {
    updatePayload.phone = normalizeOptionalString(data.phone);
  }

  if ("password" in data && typeof data.password === "string" && data.password.trim()) {
    updatePayload.password_hash = await bcrypt.hash(data.password, 10);
  }

  if (actor?.role === "admin") {
    if ("role" in data) {
      updatePayload.role = data.role;
    }

    if ("is_active" in data) {
      updatePayload.is_active = data.is_active;
    }
  }

  if (Object.keys(updatePayload).length === 0) {
    throw new AppError("ไม่มีข้อมูลที่อนุญาตให้อัปเดต", 400);
  }

  const user = await usersModel.updateUser(id, updatePayload);

  if (!user) {
    throw new AppError("ไม่พบข้อมูลผู้ใช้", 404);
  }

  return user;
};

export const softDeleteUser = async (id) => {
  const user = await usersModel.softDeleteUser(id);

  if (!user) {
    throw new AppError("ไม่พบข้อมูลผู้ใช้", 404);
  }

  return user;
};
