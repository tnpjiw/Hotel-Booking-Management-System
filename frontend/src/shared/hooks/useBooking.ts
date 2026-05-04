import { useCallback, useEffect, useState } from "react";
import type {
  Booking,
  CreateBookingData,
  UpdateBookingRoomData,
  UpdateGuestInfoData,
} from "../types/bookingTypes";
import * as bookingService from "../services/bookingsApi";
import { getApiErrorMessage } from "../utils/apiError";

export const useBooking = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingService.getAllBookings();
      setBookings(data);
    } catch (error) {
      setError(getApiErrorMessage(error, "โหลดข้อมูลการจองไม่สำเร็จ"));
    } finally {
      setLoading(false);
    }
  }, []);

  const runAction = useCallback(
    async (action: () => Promise<unknown>) => {
      try {
        setActionLoading(true);
        setError(null);
        await action();
        await fetchBookings();
        return true;
      } catch (error) {
        setError(getApiErrorMessage(error, "ทำรายการไม่สำเร็จ"));
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchBookings],
  );

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return {
    bookings,
    loading,
    actionLoading,
    error,
    fetchBookings,
    getBookingById: bookingService.getBookingById,
    createBooking: (data: CreateBookingData) =>
      runAction(() => bookingService.createBooking(data)),
    updateGuestInfo: (id: number, data: UpdateGuestInfoData) =>
      runAction(() => bookingService.updateGuestInfo(id, data)),
    updateBookingRoom: (id: number, data: UpdateBookingRoomData) =>
      runAction(() => bookingService.updateBookingRoom(id, data)),
    handleCheckIn: (id: number) => runAction(() => bookingService.checkIn(id)),
    handleCheckOut: (id: number) => runAction(() => bookingService.checkOut(id)),
    handleConfirmPayment: (id: number) =>
      runAction(() => bookingService.confirmPayment(id)),
    handleCancel: (id: number, reason?: string) =>
      runAction(() => bookingService.cancelBooking(id, reason)),
  };
};
