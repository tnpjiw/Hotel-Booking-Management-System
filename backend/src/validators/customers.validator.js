import AppError from "../utils/AppError.js";

export const PASSWORD_REQUIREMENTS_MESSAGE =
  "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร และประกอบด้วยตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ ตัวเลข และอักขระพิเศษอย่างน้อย 1 ตัว";

export const validatePasswordStrength = (password) => {
  if (typeof password !== "string" || password.trim() === "") {
    throw new AppError("กรุณากรอกรหัสผ่าน", 400);
  }

  if (
    password.length < 8 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    throw new AppError(PASSWORD_REQUIREMENTS_MESSAGE, 400);
  }
};

export const validateCustomer = (data) => {
  const requiredField = {
    full_name: "กรุณากรอกชื่อ-นามสกุล",
    email: "กรุณากรอกอีเมล",
    phone: "กรุณากรอกหมายเลขโทรศัพท์",
    password: "กรุณากรอกรหัสผ่าน",
  };

  for (const key in requiredField) {
    if (
      data[key] === undefined ||
      (typeof data[key] === "string" && data[key].trim() === "")
    ) {
      throw new AppError(requiredField[key], 400);
    }
  }

  data.full_name = data.full_name?.trim();
  data.email = data.email?.trim();
  data.phone = data.phone?.trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    throw new AppError("รูปแบบอีเมลไม่ถูกต้อง", 400);
  }

  if (!/^0[0-9]{8,9}$/.test(data.phone)) {
    throw new AppError("หมายเลขโทรศัพท์ไม่ถูกต้อง", 400);
  }

  validatePasswordStrength(data.password);
};
