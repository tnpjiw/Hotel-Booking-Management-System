import * as roomTypeModel from "../models/room-type.model.js";
import { validateRoomType } from "../validators/room-type.validator.js";
import AppError from "../utils/AppError.js";
import {
  deleteRoomTypeImageByUrl,
  isManagedRoomTypeImageUrl,
  prepareRoomTypeImages,
} from "../utils/room-type-image-storage.js";

const cleanupRoomTypeImages = async (images = []) => {
  const managedImageUrls = images
    .map((image) => image?.image_url)
    .filter((imageUrl) => isManagedRoomTypeImageUrl(imageUrl));

  if (managedImageUrls.length === 0) {
    return;
  }

  await Promise.allSettled(
    managedImageUrls.map((imageUrl) => deleteRoomTypeImageByUrl(imageUrl)),
  );
};

export const getAllRoomTypes = async () => {
  return await roomTypeModel.findAll();
};

export const getRoomTypesById = async (id) => {
  const data = await roomTypeModel.findById(id);

  if (!data) {
    throw new AppError("ไม่พบประเภทห้อง", 404);
  }

  return data;
};

export const createRoomType = async (data) => {
  validateRoomType(data);
  const preparedImages = await prepareRoomTypeImages(data.images || []);

  try {
    return await roomTypeModel.createRoomType({
      ...data,
      images: preparedImages,
    });
  } catch (err) {
    await cleanupRoomTypeImages(preparedImages);

    if (err.code === "23505") {
      throw new AppError("ชื่อประเภทห้องนี้มีอยู่แล้ว", 400);
    }
    throw err;
  }
};

export const updateRoomType = async (id, data) => {
  validateRoomType(data, { partial: true });

  const existingRoomType = await roomTypeModel.findById(id);

  if (!existingRoomType) {
    throw new AppError("ไม่พบประเภทห้อง", 404);
  }

  const existingImageUrls = new Set(
    existingRoomType.images.map((image) => image.image_url),
  );
  let preparedImages;

  try {
    preparedImages =
      data.images !== undefined ? await prepareRoomTypeImages(data.images) : undefined;

    const roomType = await roomTypeModel.updateRoomType(id, {
      ...data,
      images: preparedImages,
    });

    if (!roomType) {
      throw new AppError("ไม่พบประเภทห้อง", 404);
    }

    if (preparedImages !== undefined) {
      const nextImageUrls = new Set(
        preparedImages.map((image) => image.image_url),
      );
      const removedImages = existingRoomType.images.filter(
        (image) => !nextImageUrls.has(image.image_url),
      );

      await Promise.allSettled(
        removedImages.map((image) => deleteRoomTypeImageByUrl(image.image_url)),
      );
    }

    return roomType;
  } catch (err) {
    if (preparedImages !== undefined) {
      const uploadedImagesToCleanup = preparedImages.filter(
        (image) =>
          isManagedRoomTypeImageUrl(image.image_url) &&
          !existingImageUrls.has(image.image_url),
      );

      await cleanupRoomTypeImages(uploadedImagesToCleanup);
    }

    if (err.code === "23505") {
      throw new AppError("ชื่อประเภทห้องนี้มีอยู่แล้ว", 400);
    }

    throw err;
  }
};

export const softDeleteRoomType = async (id) => {
  const roomType = await roomTypeModel.softDeleteRoomType(id);

  if (!roomType) {
    throw new AppError("ไม่พบประเภทห้อง", 404);
  }

  return roomType;
};
