import { api } from "./axios";
import type { LoginData, LoginResponse, MeResponse, RegisterData } from "../types/authTypes";

export const login = async (data: LoginData) => {
  const res = await api.post<LoginResponse>("/login", data);
  return res.data;
};

export const register = async (user: RegisterData) => {
  const payload = {
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    password: user.password,
    role: user.role,
  };
  const res = await api.post("/register", payload);
  return res.data;
};

export const logout = async () => {
  const response = await api.post("/logout");
  return response.data;
};

export const getMe = async () => {
  const response = await api.get<MeResponse>("/me");
  return response.data;
};
