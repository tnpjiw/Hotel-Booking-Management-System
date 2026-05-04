import { api } from "./axios";
import type { AppUser, CreateUserData, UpdateUserData } from "../types/userTypes";

export const getUsers = async (): Promise<AppUser[]> => {
  const res = await api.get("/users");
  return res.data;
};

export const getUserById = async (id: number): Promise<AppUser> => {
  const res = await api.get(`/users/${id}`);
  return res.data;
};

export const createUser = async (data: CreateUserData): Promise<AppUser> => {
  const res = await api.post("/users", data);
  return res.data;
};

export const updateUser = async (id: number, data: UpdateUserData): Promise<AppUser> => {
  const res = await api.put(`/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id: number): Promise<AppUser> => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};
