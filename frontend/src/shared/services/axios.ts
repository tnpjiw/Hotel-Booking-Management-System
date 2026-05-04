import axios from "axios";

const defaultApiBaseUrl = "http://localhost:5000/api";
const apiBaseUrl = (import.meta.env.VITE_API_URL || defaultApiBaseUrl).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ดัก 401 ไว้สำหรับ flow ที่ต้องการจัดการภายหลัง
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);
