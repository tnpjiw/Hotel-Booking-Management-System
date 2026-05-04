import { api } from "./axios";
import type { RoomType, CreateRoomTypeData } from "../types/roomCategoryTypes";

export const getRoomTypes = async (): Promise<RoomType[]> => {
  const res = await api.get("/room-types");
  return res.data;
};

export const getRoomTypeById = async (id: number): Promise<RoomType> => {
  const res = await api.get(`/room-types/${id}`);
  return res.data;
};

export const createRoomType = async (data: CreateRoomTypeData): Promise<RoomType> => {
  const res = await api.post("/room-types", data);
  return res.data;
};

export const updateRoomType = async (id: number, data: Partial<CreateRoomTypeData>): Promise<RoomType> => {
  const res = await api.put(`/room-types/${id}`, data);
  return res.data;
};

export const deleteRoomType = async (id: number): Promise<void> => {
  await api.delete(`/room-types/${id}`);
};
