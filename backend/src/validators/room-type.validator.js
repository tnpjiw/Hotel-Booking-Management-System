import AppError from "../utils/AppError.js";
import { isAllowedRoomTypeImageUrl } from "../utils/image-upload-guard.js";

const MAX_ROOM_TYPE_IMAGES = Number(process.env.MAX_ROOM_TYPE_IMAGES || 12);

const requireTrimmedString = (value, message) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AppError(message, 400);
  }

  return value.trim();
};

export const validateRoomType = (data, { partial = false } = {}) => {
  if (!partial || data.name !== undefined) {
    const name = requireTrimmedString(data.name, "ต้องมีชื่อประเภทห้อง");

    if (name.length > 100) {
      throw new AppError("ชื่อประเภทห้องต้องมีความยาวไม่เกิน 100 ตัวอักษร", 400);
    }
  }

  if (!partial || data.price !== undefined) {
    if (!Number.isFinite(Number(data.price)) || Number(data.price) <= 0) {
      throw new AppError("ราคาต้องมากกว่า 0", 400);
    }
  }

  if (!partial || data.description !== undefined) {
    requireTrimmedString(data.description, "ต้องมีรายละเอียดของประเภทห้องพัก");
  }

  if (data.is_active !== undefined && typeof data.is_active !== "boolean") {
    throw new AppError("สถานะการใช้งานของประเภทห้องไม่ถูกต้อง", 400);
  }

  if (!partial && data.images === undefined) {
    throw new AppError("กรุณาเพิ่มรูปห้องอย่างน้อย 1 รูป", 400);
  }

  if (data.images !== undefined) {
    if (!Array.isArray(data.images)) {
      throw new AppError("รูปภาพต้องอยู่ในรูปแบบรายการ", 400);
    }

    if (data.images.length === 0) {
      throw new AppError("กรุณาเพิ่มรูปห้องอย่างน้อย 1 รูป", 400);
    }

    if (data.images.length > MAX_ROOM_TYPE_IMAGES) {
      throw new AppError(`เพิ่มรูปห้องได้สูงสุด ${MAX_ROOM_TYPE_IMAGES} รูป`, 400);
    }

    for (const [index, image] of data.images.entries()) {
      if (!image || typeof image !== "object") {
        throw new AppError(`ข้อมูลรูปภาพลำดับที่ ${index + 1} ไม่ถูกต้อง`, 400);
      }

      const hasImageUrl =
        typeof image.image_url === "string" && image.image_url.trim() !== "";
      const hasUploadData =
        typeof image.upload_data === "string" && image.upload_data.trim() !== "";

      if (!hasImageUrl && !hasUploadData) {
        throw new AppError("รูปภาพทุกรายการต้องมีไฟล์รูปหรือ URL", 400);
      }

      if (hasImageUrl && !isAllowedRoomTypeImageUrl(image.image_url.trim())) {
        throw new AppError(`URL รูปภาพลำดับที่ ${index + 1} ไม่ถูกต้อง`, 400);
      }

      if (
        image.sort_order !== undefined &&
        (!Number.isInteger(image.sort_order) || image.sort_order < 0)
      ) {
        throw new AppError(`ลำดับรูปภาพลำดับที่ ${index + 1} ไม่ถูกต้อง`, 400);
      }

      if (
        image.file_name !== undefined &&
        image.file_name !== null &&
        typeof image.file_name !== "string"
      ) {
        throw new AppError(`ชื่อไฟล์รูปภาพลำดับที่ ${index + 1} ไม่ถูกต้อง`, 400);
      }
    }
  }
};
