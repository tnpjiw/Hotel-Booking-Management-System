import type { Booking } from "../types/bookingTypes";

const GUEST_BOOKING_CACHE_KEY = "guest_booking_cache";

const canUseStorage = () => typeof window !== "undefined" && !!window.localStorage;

export const getCachedBookings = (): Booking[] => {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(GUEST_BOOKING_CACHE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveCachedBookings = (bookings: Booking[]) => {
  if (!canUseStorage()) return;

  window.localStorage.setItem(GUEST_BOOKING_CACHE_KEY, JSON.stringify(bookings.slice(0, 20)));
};

export const upsertCachedBooking = (booking: Booking) => {
  const current = getCachedBookings();
  const next = [booking, ...current.filter((item) => item.id !== booking.id)];
  saveCachedBookings(next);
};

