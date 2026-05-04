import AppError from "../utils/AppError.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[0-9+()\-\s]{8,20}$/;

const parseDateOnly = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  date.setHours(0, 0, 0, 0);
  return date;
};

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const requireTrimmedString = (value, message) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AppError(message, 400);
  }

  return value.trim();
};

const normalizeOptionalString = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
};

const validateGuestName = (value, { required = true } = {}) => {
  if (!required && (value === undefined || value === null || String(value).trim() === "")) {
    return;
  }

  const guestName = requireTrimmedString(value, "กรุณากรอกชื่อผู้จอง");

  if (guestName.length > 100) {
    throw new AppError("ชื่อผู้จองต้องมีความยาวไม่เกิน 100 ตัวอักษร", 400);
  }
};

const validateGuestEmail = (value, { required = true } = {}) => {
  if (!required && (value === undefined || value === null || String(value).trim() === "")) {
    return;
  }

  const guestEmail = requireTrimmedString(value, "กรุณากรอกอีเมล");

  if (guestEmail.length > 100 || !emailRegex.test(guestEmail)) {
    throw new AppError("รูปแบบอีเมลไม่ถูกต้อง", 400);
  }
};

const validateGuestPhone = (value, { required = false } = {}) => {
  if (!required && (value === undefined || value === null || String(value).trim() === "")) {
    return;
  }

  const guestPhone = requireTrimmedString(value, "กรุณากรอกเบอร์โทรศัพท์");

  if (guestPhone.length > 20 || !phoneRegex.test(guestPhone)) {
    throw new AppError("รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง", 400);
  }
};

export const validateGuestContactInfo = (
  data,
  { requireName = true, requireEmail = true, requirePhone = false } = {},
) => {
  validateGuestName(data.guest_name, { required: requireName });
  validateGuestEmail(data.guest_email, { required: requireEmail });
  validateGuestPhone(data.guest_phone, { required: requirePhone });
};

export const validateBookingLookupInput = ({ booking_code, guest_email, guest_phone }) => {
  const normalizedCode = requireTrimmedString(booking_code, "กรุณากรอกรหัสการจอง");
  const normalizedEmail = normalizeOptionalString(guest_email);
  const normalizedPhone = normalizeOptionalString(guest_phone);

  if (!normalizedEmail && !normalizedPhone) {
    throw new AppError("กรุณากรอกอีเมลหรือเบอร์โทรที่ใช้จอง", 400);
  }

  if (normalizedCode.length > 50) {
    throw new AppError("รหัสการจองไม่ถูกต้อง", 400);
  }

  if (normalizedEmail) {
    validateGuestEmail(normalizedEmail);
  }

  if (normalizedPhone) {
    validateGuestPhone(normalizedPhone);
  }
};

const validateBookingItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("กรุณาเลือกประเภทห้องพักอย่างน้อย 1 รายการ", 400);
  }

  items.forEach((item, index) => {
    if (!Number.isInteger(item?.room_type_id) || item.room_type_id <= 0) {
      throw new AppError(`ประเภทห้องพักรายการที่ ${index + 1} ไม่ถูกต้อง`, 400);
    }

    if (!Number.isInteger(item?.quantity) || item.quantity <= 0) {
      throw new AppError(`จำนวนห้องของรายการที่ ${index + 1} ต้องเป็นจำนวนเต็มที่มากกว่า 0`, 400);
    }
  });
};

export const validatePaymentSlipInput = (data) => {
  if (!data || typeof data !== "object") {
    throw new AppError("ข้อมูลสลิปการชำระเงินไม่ถูกต้อง", 400);
  }

  if (typeof data.payment_slip_upload !== "string" || data.payment_slip_upload.trim() === "") {
    throw new AppError("กรุณาแนบสลิปการชำระเงิน", 400);
  }

  if (
    data.payment_slip_file_name !== undefined &&
    data.payment_slip_file_name !== null &&
    typeof data.payment_slip_file_name !== "string"
  ) {
    throw new AppError("ชื่อไฟล์สลิปการชำระเงินไม่ถูกต้อง", 400);
  }
};

export const validateBooking = (data) => {
  validateGuestContactInfo(data);
  requireTrimmedString(data.check_in, "ต้องมีวันที่เช็คอิน");
  requireTrimmedString(data.check_out, "ต้องมีวันที่เช็คเอาท์");

  if (Array.isArray(data.booking_items) && data.booking_items.length > 0) {
    validateBookingItems(data.booking_items);
  } else {
    if (!Number.isInteger(data.room_type_id) || data.room_type_id <= 0) {
      throw new AppError("ประเภทห้องพักไม่ถูกต้อง", 400);
    }

    if (!Number.isInteger(data.quantity) || data.quantity <= 0) {
      throw new AppError("จำนวนห้องต้องเป็นจำนวนเต็มที่มากกว่า 0", 400);
    }
  }

  const checkInDate = parseDateOnly(data.check_in);
  const checkOutDate = parseDateOnly(data.check_out);

  if (!checkInDate) {
    throw new AppError("วันที่เช็คอินไม่ถูกต้อง", 400);
  }

  if (!checkOutDate) {
    throw new AppError("วันที่เช็คเอาท์ไม่ถูกต้อง", 400);
  }

  if (checkInDate < startOfToday()) {
    throw new AppError("วันที่เช็คอินต้องเป็นวันนี้หรือวันถัดไป", 400);
  }

  if (checkOutDate <= checkInDate) {
    throw new AppError("วันเช็คเอาท์ต้องมากกว่าวันเช็คอิน", 400);
  }

  if (
    data.total_price !== undefined &&
    (!Number.isFinite(Number(data.total_price)) || Number(data.total_price) <= 0)
  ) {
    throw new AppError("ราคารวมต้องมากกว่า 0", 400);
  }

  if (
    data.payment_slip_upload !== undefined &&
    data.payment_slip_upload !== null &&
    typeof data.payment_slip_upload !== "string"
  ) {
    throw new AppError("ข้อมูลสลิปการชำระเงินไม่ถูกต้อง", 400);
  }

  if (
    data.payment_slip_file_name !== undefined &&
    data.payment_slip_file_name !== null &&
    typeof data.payment_slip_file_name !== "string"
  ) {
    throw new AppError("ชื่อไฟล์สลิปการชำระเงินไม่ถูกต้อง", 400);
  }
};
