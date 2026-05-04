import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useBooking } from "../../../shared/hooks/useBooking";
import { getRooms } from "../../../shared/services/roomsApi";
import { getRoomTypes } from "../../../shared/services/roomTypeApi";
import type { CreateBookingData } from "../../../shared/types/bookingTypes";
import type { RoomType } from "../../../shared/types/roomCategoryTypes";
import type { Room } from "../../../shared/types/roomInventoryTypes";
import {
  buildBookingPages,
  buildBookingStats,
  calculateNights,
  emptyCreateForm,
} from "./bookingsPage.utils";
import { useBookingDetailEditor } from "./useBookingDetailEditor";

export const useBookingsAdminPage = () => {
  const {
    bookings,
    loading,
    actionLoading,
    error,
    createBooking,
    getBookingById,
    updateGuestInfo,
    updateBookingRoom,
    handleCheckIn,
    handleCheckOut,
    handleConfirmPayment,
    handleCancel,
  } = useBooking();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateBookingData>(emptyCreateForm);

  const perPage = 10;

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [roomTypeData, roomData] = await Promise.all([getRoomTypes(), getRooms()]);
        setRoomTypes(roomTypeData.filter((roomType) => roomType.is_active));
        setRooms(roomData);
      } catch (loadError) {
        console.error(loadError);
      }
    };

    void loadOptions();
  }, []);

  const filteredBookings = useMemo(() => {
    const keyword = search.toLowerCase();

    return bookings.filter((booking) => {
      return (
        !search ||
        booking.booking_code.toLowerCase().includes(keyword) ||
        booking.guest_name.toLowerCase().includes(keyword) ||
        booking.guest_email.toLowerCase().includes(keyword) ||
        (booking.guest_phone || "").toLowerCase().includes(keyword)
      );
    });
  }, [bookings, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / perPage));
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );
  const pages = buildBookingPages(totalPages);
  const stats = buildBookingStats(bookings);
  const nights = useMemo(
    () => calculateNights(createForm.check_in, createForm.check_out),
    [createForm.check_in, createForm.check_out],
  );

  const detailEditor = useBookingDetailEditor({
    bookings,
    rooms,
    getBookingById,
    updateGuestInfo,
    updateBookingRoom,
  });

  const closeCreateModal = () => {
    setIsCreateOpen(false);
    setCreateForm(emptyCreateForm);
  };

  const openCreateModal = () => {
    setIsCreateOpen(true);
  };

  const updateCreateForm = <K extends keyof CreateBookingData>(field: K, value: CreateBookingData[K]) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitCreateBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (nights <= 0) return;

    const success = await createBooking(createForm);
    if (success) {
      closeCreateModal();
    }
  };

  const confirmPayment = async (bookingId: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการชำระเงิน",
      text: "เมื่อตรวจสอบสลิปเรียบร้อย ระบบจะเปลี่ยนสถานะรายการนี้เป็นชำระเงินแล้ว",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการชำระ",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#166534",
    });

    if (isConfirmed) {
      await handleConfirmPayment(bookingId);
    }
  };

  const checkInBooking = async (bookingId: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการเช็คอิน",
      text: "ยืนยันว่าลูกค้าเข้าพักเรียบร้อยแล้วใช่หรือไม่",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการเช็คอิน",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#1d4ed8",
    });

    if (isConfirmed) {
      await handleCheckIn(bookingId);
    }
  };

  const checkOutBooking = async (bookingId: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการเช็คเอาท์",
      text: "ยืนยันว่าลูกค้าออกจากที่พักเรียบร้อยแล้วใช่หรือไม่",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการเช็คเอาท์",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#4b5563",
    });

    if (isConfirmed) {
      await handleCheckOut(bookingId);
    }
  };

  const cancelBooking = async (bookingId: number) => {
    const { isConfirmed, value } = await Swal.fire({
      title: "ยืนยันการยกเลิกการจอง",
      input: "textarea",
      inputLabel: "เหตุผลการยกเลิก (ไม่บังคับ)",
      inputPlaceholder: "เช่น เปลี่ยนแผนการเดินทาง",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการยกเลิก",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#7f1d1d",
    });

    if (isConfirmed) {
      await handleCancel(bookingId, value || undefined);
    }
  };

  return {
    loading,
    actionLoading,
    error,
    search,
    currentPage,
    roomTypes,
    rooms,
    isCreateOpen,
    createForm,
    pages,
    stats,
    nights,
    filteredCount: filteredBookings.length,
    paginatedBookings,
    openCreateModal,
    closeCreateModal,
    setCurrentPage,
    setSearch,
    updateCreateForm,
    submitCreateBooking,
    confirmPayment,
    checkInBooking,
    checkOutBooking,
    cancelBooking,
    ...detailEditor,
  };
};
