import type { Booking } from "../types/bookingTypes";

export const formatBookingDate = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("th-TH", {
    dateStyle: "medium",
  });
};

export const formatBookingDateTime = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export const formatBookingCurrency = (value?: number | null) =>
  `฿${Number(value || 0).toLocaleString()}`;

export const getBookingRoomTypeName = (booking: Booking) => {
  const bookingRoomTypeNames = Array.from(
    new Set(
      (booking.booking_rooms || [])
        .map((room) => room.room_type_name?.trim())
        .filter((name): name is string => Boolean(name)),
    ),
  );

  if (bookingRoomTypeNames.length > 0) {
    return bookingRoomTypeNames.join(", ");
  }

  return booking.room_type_name || "-";
};

export const getBookingRoomQuantity = (booking: Booking) => {
  const quantity = Number(booking.room_quantity ?? booking.booking_rooms?.length ?? 0);
  return quantity > 0 ? quantity : booking.booking_rooms?.length || 0;
};

export const bookingStatusLabelMap: Record<string, string> = {
  booked: "จองแล้ว",
  checked_in: "เช็คอินแล้ว",
  completed: "เข้าพักเสร็จสิ้น",
  cancelled: "ยกเลิกแล้ว",
};

export const paymentStatusLabelMap: Record<string, string> = {
  pending: "รอตรวจสอบ",
  paid: "ชำระแล้ว",
  failed: "ไม่สำเร็จ",
  refunded: "คืนเงินแล้ว",
};
