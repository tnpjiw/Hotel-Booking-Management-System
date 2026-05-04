import { useState } from "react";
import Swal from "sweetalert2";
import type { Booking, BookingRoom } from "../../../shared/types/bookingTypes";
import type { Room } from "../../../shared/types/roomInventoryTypes";
import { getRoomAvailabilityBreakdown, type RoomAssignmentMap } from "./bookingsPage.utils";

export type GuestFormState = { guest_name: string; guest_email: string; guest_phone: string };

type UpdateBookingRoomPayload = { booking_id: number; room_id: number; price: number; night: number };
type UseBookingDetailEditorParams = {
  bookings: Booking[];
  rooms: Room[];
  getBookingById: (bookingId: number) => Promise<Booking>;
  updateGuestInfo: (bookingId: number, data: GuestFormState) => Promise<boolean>;
  updateBookingRoom: (bookingRoomId: number, payload: UpdateBookingRoomPayload) => Promise<boolean>;
};

const createGuestForm = (booking: Booking): GuestFormState => ({ guest_name: booking.guest_name, guest_email: booking.guest_email, guest_phone: booking.guest_phone ?? "" });
const createRoomAssignments = (booking: Booking): RoomAssignmentMap => Object.fromEntries((booking.booking_rooms ?? []).map((room) => [room.id, room.room_id]));

export const useBookingDetailEditor = ({ bookings, rooms, getBookingById, updateGuestInfo, updateBookingRoom }: UseBookingDetailEditorParams) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [guestForm, setGuestForm] = useState<GuestFormState>({ guest_name: "", guest_email: "", guest_phone: "" });
  const [roomAssignments, setRoomAssignments] = useState<RoomAssignmentMap>({});

  const loadBookingDetail = async (bookingId: number) => {
    const detail = await getBookingById(bookingId);
    setSelectedBooking(detail);
    setGuestForm(createGuestForm(detail));
    setRoomAssignments(createRoomAssignments(detail));
    return detail;
  };

  const openEditModal = async (bookingId: number) => { await loadBookingDetail(bookingId); setIsEditOpen(true); };
  const closeEditModal = () => { setIsEditOpen(false); setSelectedBooking(null); setRoomAssignments({}); };
  const updateGuestForm = <K extends keyof GuestFormState>(field: K, value: GuestFormState[K]) => setGuestForm((prev) => ({ ...prev, [field]: value }));
  const updateRoomAssignment = (bookingRoomId: number, roomId: number) => setRoomAssignments((prev) => ({ ...prev, [bookingRoomId]: roomId }));

  const getAvailabilityBreakdown = (bookingRoom: BookingRoom) => {
    if (!selectedBooking) return { assignableRooms: [] as Room[], unavailableRooms: [] };
    return getRoomAvailabilityBreakdown({ bookingRoom, selectedBooking, bookings, rooms, roomAssignments });
  };

  const submitGuestUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedBooking) return;
    const success = await updateGuestInfo(selectedBooking.id, guestForm);
    if (success) await loadBookingDetail(selectedBooking.id);
  };

  const submitRoomUpdate = async (room: BookingRoom) => {
    if (!selectedBooking) return;

    const nextRoomId = roomAssignments[room.id] ?? room.room_id;
    const nextRoom = rooms.find((item) => item.id === nextRoomId);
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการเปลี่ยนห้องพัก",
      text: nextRoom?.room_number ? `ต้องการย้ายรายการนี้ไปยังห้อง ${nextRoom.room_number} ใช่หรือไม่` : "ต้องการบันทึกการเปลี่ยนห้องพักใช่หรือไม่",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการเปลี่ยนห้อง",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#3b2a14",
    });
    if (!isConfirmed) return;

    const success = await updateBookingRoom(room.id, {
      booking_id: selectedBooking.id,
      room_id: nextRoomId,
      price: room.price,
      night: room.nights,
    });

    if (success) await loadBookingDetail(selectedBooking.id);
  };

  return {
    isEditOpen,
    selectedBooking,
    guestForm,
    roomAssignments,
    openEditModal,
    closeEditModal,
    updateGuestForm,
    updateRoomAssignment,
    getAvailabilityBreakdown,
    submitGuestUpdate,
    submitRoomUpdate,
  };
};
