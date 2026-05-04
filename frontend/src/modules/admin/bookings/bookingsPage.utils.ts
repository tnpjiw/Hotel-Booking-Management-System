import type { Booking, BookingRoom, CreateBookingData } from "../../../shared/types/bookingTypes";
import type { Room } from "../../../shared/types/roomInventoryTypes";

export type PageItem = number | "...";

export type RoomAssignmentMap = Record<number, number>;

export type RoomAvailabilityReason = {
  room_number: string;
  reason: string;
};

export const STATUS_STYLE: Record<string, string> = {
  booked: "bg-green-50 text-green-600 border-green-100",
  checked_in: "bg-blue-50 text-blue-500 border-blue-100",
  completed: "bg-gray-100 text-gray-500 border-gray-200",
  cancelled: "bg-red-50 text-red-400 border-red-100",
};

export const STATUS_LABEL: Record<string, string> = {
  booked: "ยืนยันการจอง",
  checked_in: "เช็คอินแล้ว",
  completed: "เสร็จสิ้น",
  cancelled: "ยกเลิกแล้ว",
};

export const PAYMENT_STYLE: Record<string, string> = {
  paid: "bg-green-600 text-white border-green-600",
  pending: "bg-orange-50 text-orange-400 border-orange-100",
};

export const PAYMENT_LABEL: Record<string, string> = {
  paid: "ชำระเงินแล้ว",
  pending: "ค้างชำระ",
};

export const ACTIVE_ROOM_HOLD_STATUSES = new Set(["booked", "checked_in"]);

export const emptyCreateForm: CreateBookingData = {
  guest_name: "",
  guest_email: "",
  guest_phone: "",
  room_type_id: 0,
  check_in: "",
  check_out: "",
  quantity: 1,
};

export const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("th-TH") : "-";

export const formatCurrency = (value: number) => `฿${Number(value || 0).toLocaleString()}`;

export const calculateNights = (checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end.getTime() - start.getTime();

  if (Number.isNaN(diffMs) || diffMs <= 0) return 0;

  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const hasDateOverlap = (
  checkInA?: string | null,
  checkOutA?: string | null,
  checkInB?: string | null,
  checkOutB?: string | null,
) => {
  if (!checkInA || !checkOutA || !checkInB || !checkOutB) {
    return false;
  }

  return new Date(checkInA) < new Date(checkOutB) && new Date(checkOutA) > new Date(checkInB);
};

export const buildBookingPages = (totalPages: number): PageItem[] =>
  totalPages <= 5 ? Array.from({ length: totalPages }, (_, index) => index + 1) : [1, 2, 3, "...", totalPages];

export const buildBookingStats = (bookings: Booking[]) => [
  { label: "การจองทั้งหมด", value: bookings.length, color: "border-l-[#3b2a14]" },
  {
    label: "ยืนยันการจอง",
    value: bookings.filter((booking) => booking.status === "booked").length,
    color: "border-l-green-600",
  },
  {
    label: "CHECK-IN วันนี้",
    value: bookings.filter((booking) => booking.status === "checked_in").length,
    color: "border-l-blue-400",
  },
  {
    label: "ค้างชำระ",
    value: bookings.filter((booking) => booking.payment_status === "pending").length,
    color: "border-l-orange-300",
  },
  {
    label: "ยกเลิก",
    value: bookings.filter((booking) => booking.status === "cancelled").length,
    color: "border-l-red-500",
  },
];

type AvailabilityInput = {
  bookingRoom: BookingRoom;
  selectedBooking: Booking;
  bookings: Booking[];
  rooms: Room[];
  roomAssignments: RoomAssignmentMap;
};

export const getRoomAvailabilityBreakdown = ({
  bookingRoom,
  selectedBooking,
  bookings,
  rooms,
  roomAssignments,
}: AvailabilityInput) => {
  const currentAssignedRoomId = roomAssignments[bookingRoom.id] ?? bookingRoom.room_id;
  const currentAssignedRoom =
    rooms.find((room) => room.id === currentAssignedRoomId) ??
    rooms.find((room) => room.id === bookingRoom.room_id);
  const requiredRoomTypeId = currentAssignedRoom?.room_type_id;

  const occupiedRoomIds = new Set(
    bookings
      .filter(
        (item) =>
          item.id !== selectedBooking.id &&
          ACTIVE_ROOM_HOLD_STATUSES.has(item.status) &&
          hasDateOverlap(selectedBooking.check_in, selectedBooking.check_out, item.check_in, item.check_out),
      )
      .flatMap((item) => (item.booking_rooms ?? []).map((room) => room.room_id)),
  );

  const siblingAssignedRoomIds = new Set(
    (selectedBooking.booking_rooms ?? [])
      .filter((item) => item.id !== bookingRoom.id)
      .map((item) => roomAssignments[item.id] ?? item.room_id),
  );

  const sameTypeRooms = rooms.filter((room) => !requiredRoomTypeId || room.room_type_id === requiredRoomTypeId);

  const assignableRooms: Room[] = [];
  const unavailableRooms: RoomAvailabilityReason[] = [];

  sameTypeRooms.forEach((room) => {
    let reason = "";

    if (!room.is_active) {
      reason = "ห้องถูกปิดการใช้งาน";
    } else if (room.status === "maintenance") {
      reason = "ห้องอยู่ระหว่างปิดปรับปรุง";
    } else if (siblingAssignedRoomIds.has(room.id)) {
      reason = "ห้องนี้ถูกใช้ในรายการจองนี้แล้ว";
    } else if (occupiedRoomIds.has(room.id)) {
      reason = "ห้องนี้มีรายการจองทับช่วงวัน";
    }

    if (reason) {
      unavailableRooms.push({
        room_number: room.room_number,
        reason,
      });
      return;
    }

    assignableRooms.push(room);
  });

  return {
    assignableRooms,
    unavailableRooms,
  };
};

