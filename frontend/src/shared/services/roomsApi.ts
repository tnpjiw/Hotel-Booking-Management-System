import { api } from "./axios";
import type { Room, CreateRoomData } from "../types/roomInventoryTypes";

export const getRooms = async (): Promise<Room[]> => {
  const res = await api.get("/rooms");
  return res.data;
};

export const createRoom = async (data: CreateRoomData): Promise<Room> => {
  const res = await api.post("/rooms", data);
  return res.data;
};

export const updateRoom = async (id: number, data: Partial<CreateRoomData>): Promise<Room> => {
  const res = await api.put(`/rooms/${id}`, data);
  return res.data;
};

export const deleteRoom = async (id: number): Promise<void> => {
  await api.delete(`/rooms/${id}`);
};
