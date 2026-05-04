import * as roomsModel from "../models/rooms.model.js";
import AppError from "../utils/AppError.js";
import { validateRoom } from "../validators/rooms.validator.js";

const mapRoomPersistenceError = (error) => {
  if (error.code === "23505") {
    throw new AppError("หมายเลขห้องนี้มีอยู่แล้ว", 400);
  }

  if (error.code === "23503") {
    throw new AppError("ไม่พบประเภทห้องที่เลือก", 400);
  }

  if (error.code === "22P02") {
    throw new AppError("ข้อมูลห้องพักไม่ถูกต้อง", 400);
  }

  throw error;
};

export const getAllRooms = async () => {
  return await roomsModel.findAll();
};

export const getRoomById = async (id) => {
  const data = await roomsModel.findById(id);

  if (!data) {
    throw new AppError("ไม่พบห้องพัก", 404);
  }

  return data;
};

export const createRoom = async (data) => {
  const normalizedData = validateRoom(data);

  try {
    return await roomsModel.createRoom(normalizedData);
  } catch (error) {
    mapRoomPersistenceError(error);
  }
};

export const updateRoom = async (id, data) => {
  const normalizedData = validateRoom(data, { partial: true });
  let room;

  try {
    room = await roomsModel.updateRoom(id, normalizedData);
  } catch (error) {
    mapRoomPersistenceError(error);
  }

  if (!room) {
    throw new AppError("ไม่พบหมายเลขห้อง", 404);
  }

  return room;
};

export const softDeleteRoom = async (id) => {
  const room = await roomsModel.softDeleteRoom(id);

  if (!room) {
    throw new AppError("ไม่พบหมายเลขห้อง", 404);
  }

  return room;
};
