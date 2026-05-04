import AppError from "./AppError.js";

const mimeExtensionMap = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/;

const formatBytes = (bytes) => {
  if (bytes >= 1024 * 1024) {
    return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
  }

  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${bytes} bytes`;
};

export const isSupportedImageMimeType = (mimeType = "") =>
  Object.prototype.hasOwnProperty.call(mimeExtensionMap, String(mimeType).toLowerCase());

export const parseImageDataUrl = (
  value,
  { fieldLabel = "รูปภาพ", maxBytes = 5 * 1024 * 1024 } = {},
) => {
  const match = value?.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);

  if (!match) {
    throw new AppError(`${fieldLabel}ไม่ถูกต้อง`, 400);
  }

  const mimeType = match[1].toLowerCase();
  const extension = mimeExtensionMap[mimeType];

  if (!extension) {
    throw new AppError(`${fieldLabel}รองรับเฉพาะไฟล์ JPG, PNG, WEBP และ GIF`, 400);
  }

  const sanitizedBase64 = match[2].replace(/\s+/g, "");

  if (!base64Pattern.test(sanitizedBase64)) {
    throw new AppError(`${fieldLabel}ไม่ถูกต้อง`, 400);
  }

  const buffer = Buffer.from(sanitizedBase64, "base64");

  if (!buffer.length) {
    throw new AppError(`${fieldLabel}ไม่ถูกต้อง`, 400);
  }

  if (buffer.length > maxBytes) {
    throw new AppError(
      `${fieldLabel}ต้องมีขนาดไม่เกิน ${formatBytes(maxBytes)}`,
      400,
    );
  }

  return {
    buffer,
    extension,
    mimeType,
    byteSize: buffer.length,
  };
};

export const isAllowedRoomTypeImageUrl = (value = "") =>
  /^https?:\/\/\S+$/i.test(value) || value.startsWith("/uploads/room-types/");
