import { api } from "./axios";
import type {
  Booking,
  BookingActionResponse,
  CreateBookingData,
  BookingLookupData,
  SubmitPaymentSlipData,
  UpdateBookingRoomData,
  UpdateGuestInfoData,
} from "../types/bookingTypes";

export const getAllBookings = async (): Promise<Booking[]> => {
  const res = await api.get("/bookings");
  return res.data;
};

export const getMyBookings = async (): Promise<Booking[]> => {
  const res = await api.get("/bookings/mine");
  return res.data;
};

export const getBookingById = async (id: number): Promise<Booking> => {
  const res = await api.get(`/bookings/${id}`);
  return res.data;
};

export const createBooking = async (data: CreateBookingData): Promise<Booking> => {
  const res = await api.post("/bookings", data);
  return res.data;
};

export const lookupBooking = async (data: BookingLookupData): Promise<Booking> => {
  const res = await api.post("/bookings/lookup", data);
  return res.data;
};

export const submitPaymentSlip = async (
  id: number,
  data: SubmitPaymentSlipData,
): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/payment-slip`, data);
  return res.data;
};

export const submitPaymentSlipByLookup = async (
  data: BookingLookupData & SubmitPaymentSlipData,
): Promise<BookingActionResponse> => {
  const res = await api.put("/bookings/lookup/payment-slip", data);
  return res.data;
};

export const updateGuestInfo = async (
  id: number,
  data: UpdateGuestInfoData,
): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/guest`, data);
  return res.data;
};

export const updateBookingRoom = async (
  id: number,
  data: UpdateBookingRoomData,
): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/bookingrooms`, data);
  return res.data;
};

export const checkIn = async (id: number): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/checkin`);
  return res.data;
};

export const checkOut = async (id: number): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/checkout`);
  return res.data;
};

export const confirmPayment = async (id: number): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/payment`);
  return res.data;
};

export const cancelBooking = async (
  id: number,
  cancellation_reason?: string,
): Promise<BookingActionResponse> => {
  const res = await api.put(`/bookings/${id}/cancel`, { cancellation_reason });
  return res.data;
};

export const cancelBookingByLookup = async (
  data: BookingLookupData & { cancellation_reason?: string },
): Promise<BookingActionResponse> => {
  const res = await api.put("/bookings/lookup/cancel", data);
  return res.data;
};
