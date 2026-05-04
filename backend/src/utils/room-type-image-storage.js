import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import AppError from "./AppError.js";
import {
  isAllowedRoomTypeImageUrl,
  parseImageDataUrl,
} from "./image-upload-guard.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadsRoot = path.resolve(__dirname, "../../uploads");
const roomTypeUploadsDir = path.join(uploadsRoot, "room-types");
const MAX_ROOM_TYPE_IMAGE_BYTES = Number(
  process.env.MAX_ROOM_TYPE_IMAGE_BYTES || 8 * 1024 * 1024,
);

const ensureUploadDir = async () => {
  await mkdir(roomTypeUploadsDir, { recursive: true });
};

const isPathInsideDirectory = (filePath, directoryPath) => {
  const relativePath = path.relative(directoryPath, filePath);
  return (
    relativePath === "" ||
    (!relativePath.startsWith("..") && !path.isAbsolute(relativePath))
  );
};

const normalizeSortOrder = (value, fallback) =>
  Number.isInteger(value) && value >= 0 ? value : fallback;

export const saveRoomTypeImage = async (uploadData, fileName = "room-image") => {
  await ensureUploadDir();

  const { buffer, extension } = parseImageDataUrl(uploadData, {
    fieldLabel: "รูปภาพห้องพัก",
    maxBytes: MAX_ROOM_TYPE_IMAGE_BYTES,
  });

  const normalizedBaseName = path
    .basename(fileName, path.extname(fileName))
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "room-image";

  const nextFileName = `${normalizedBaseName}-${randomUUID()}${extension}`;
  const filePath = path.join(roomTypeUploadsDir, nextFileName);

  await writeFile(filePath, buffer);
  return `/uploads/room-types/${nextFileName}`;
};

export const prepareRoomTypeImages = async (images = []) => {
  const normalizedImages = [];

  try {
    for (const [index, image] of images.entries()) {
      const sortOrder = normalizeSortOrder(image?.sort_order, index);

      if (typeof image?.upload_data === "string" && image.upload_data.trim()) {
        const imageUrl = await saveRoomTypeImage(image.upload_data, image.file_name);
        normalizedImages.push({
          image_url: imageUrl,
          sort_order: sortOrder,
        });
        continue;
      }

      if (typeof image?.image_url === "string" && image.image_url.trim()) {
        const imageUrl = image.image_url.trim();

        if (!isAllowedRoomTypeImageUrl(imageUrl)) {
          throw new AppError("URL รูปภาพห้องพักไม่ถูกต้อง", 400);
        }

        normalizedImages.push({
          image_url: imageUrl,
          sort_order: sortOrder,
        });
      }
    }
  } catch (error) {
    await Promise.allSettled(
      normalizedImages.map((image) => deleteRoomTypeImageByUrl(image.image_url)),
    );

    throw error;
  }

  return normalizedImages;
};

export const isManagedRoomTypeImageUrl = (imageUrl = "") =>
  typeof imageUrl === "string" && imageUrl.startsWith("/uploads/room-types/");

export const resolveManagedRoomTypeImagePath = (imageUrl) => {
  if (!isManagedRoomTypeImageUrl(imageUrl)) {
    throw new AppError("ไม่พบไฟล์รูปภาพห้องพักที่ระบบจัดการ", 404);
  }

  const relativePath = imageUrl.replace("/uploads/", "");
  const filePath = path.resolve(uploadsRoot, relativePath);

  if (!isPathInsideDirectory(filePath, roomTypeUploadsDir)) {
    throw new AppError("ไม่พบไฟล์รูปภาพห้องพักที่ระบบจัดการ", 404);
  }

  return filePath;
};

export const deleteRoomTypeImageByUrl = async (imageUrl) => {
  if (!isManagedRoomTypeImageUrl(imageUrl)) {
    return;
  }

  const filePath = resolveManagedRoomTypeImagePath(imageUrl);

  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};
