import AppError from "../utils/AppError.js";

const ROOM_STATUSES = ["available", "maintenance"];
const hasValue = (value) => value !== undefined;

export const validateRoom = (data, { partial = false } = {}) => {
  if (!data || typeof data !== "object") {
    throw new AppError("ข้อมูลห้องพักไม่ถูกต้อง", 400);
  }

  const normalizedData = {};

  if (!partial || hasValue(data.room_number)) {
    if (typeof data.room_number !== "string" || !data.room_number.trim()) {
      throw new AppError("ต้องมีหมายเลขห้อง", 400);
    }

    normalizedData.room_number = data.room_number.trim();
  }

  if (!partial || hasValue(data.room_type_id)) {
    const roomTypeId = Number(data.room_type_id);

    if (!Number.isInteger(roomTypeId) || roomTypeId <= 0) {
      throw new AppError("ประเภทห้องไม่ถูกต้อง", 400);
    }

    normalizedData.room_type_id = roomTypeId;
  }

  if (hasValue(data.status)) {
    if (!ROOM_STATUSES.includes(data.status)) {
      throw new AppError("สถานะห้องไม่ถูกต้อง", 400);
    }

    normalizedData.status = data.status;
  }

  if (hasValue(data.is_active)) {
    if (typeof data.is_active !== "boolean") {
      throw new AppError("สถานะการใช้งานห้องไม่ถูกต้อง", 400);
    }

    normalizedData.is_active = data.is_active;
  }

  if (partial && Object.keys(normalizedData).length === 0) {
    throw new AppError("ไม่มีข้อมูลสำหรับอัปเดตห้องพัก", 400);
  }

  return normalizedData;
};
