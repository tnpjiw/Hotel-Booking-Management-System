import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useBooking } from "../../../shared/hooks/useBooking";
import type { Booking } from "../../../shared/types/bookingTypes";
import { formatBookingCurrency } from "../../../shared/utils/bookingDisplay";

type PaymentStat = {
  label: string;
  value: string | number;
  sub: string;
  color: string;
};

const buildPendingPayments = (bookings: Booking[], search: string) => {
  const keyword = search.trim().toLowerCase();

  return bookings.filter((booking) => {
    const matchesSearch =
      !keyword ||
      booking.booking_code.toLowerCase().includes(keyword) ||
      booking.guest_name.toLowerCase().includes(keyword) ||
      booking.guest_email.toLowerCase().includes(keyword) ||
      (booking.guest_phone || "").toLowerCase().includes(keyword);

    return booking.payment_status === "pending" && booking.status !== "cancelled" && matchesSearch;
  });
};

const buildReviewedPayments = (bookings: Booking[]) =>
  bookings
    .filter((booking) => booking.payment_status === "paid" || booking.status === "cancelled")
    .sort((left, right) => {
      const leftTime = new Date(
        left.cancelled_at || left.payment_submitted_at || left.created_at || left.check_in,
      ).getTime();
      const rightTime = new Date(
        right.cancelled_at || right.payment_submitted_at || right.created_at || right.check_in,
      ).getTime();
      return rightTime - leftTime;
    })
    .slice(0, 8);

const buildPaymentStats = (bookings: Booking[]): PaymentStat[] => {
  const pendingCount = bookings.filter(
    (booking) => booking.payment_status === "pending" && booking.status !== "cancelled",
  ).length;
  const paidToday = bookings.filter((booking) => {
    if (booking.payment_status !== "paid") return false;
    const date = new Date(booking.payment_submitted_at || booking.created_at || booking.check_in);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }).length;
  const paidTotal = bookings
    .filter((booking) => booking.payment_status === "paid")
    .reduce((sum, booking) => sum + Number(booking.total_price), 0);
  const cancelledCount = bookings.filter((booking) => booking.status === "cancelled").length;

  return [
    { label: "รออนุมัติ", value: pendingCount, sub: "รายการ", color: "border-l-orange-400" },
    { label: "ยืนยันวันนี้", value: paidToday, sub: "รายการ", color: "border-l-green-600" },
    { label: "ยอดชำระแล้ว", value: formatBookingCurrency(paidTotal), sub: "", color: "border-l-[#BFA054]" },
    { label: "ยกเลิกแล้ว", value: cancelledCount, sub: "รายการ", color: "border-l-red-500" },
  ];
};

export const usePaymentManagementPage = () => {
  const {
    bookings,
    loading,
    error,
    actionLoading,
    getBookingById,
    handleConfirmPayment,
    handleCancel,
  } = useBooking();

  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const pendingBookings = useMemo(
    () => buildPendingPayments(bookings, search),
    [bookings, search],
  );
  const reviewedBookings = useMemo(() => buildReviewedPayments(bookings), [bookings]);
  const stats = useMemo(() => buildPaymentStats(bookings), [bookings]);

  const openBookingDetail = async (booking: Booking) => {
    try {
      setDetailLoading(true);
      setSelectedBooking(booking);
      const detail = await getBookingById(booking.id);
      setSelectedBooking(detail);
    } catch {
      setSelectedBooking(booking);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeBookingDetail = () => {
    setSelectedBooking(null);
    setDetailLoading(false);
  };

  const approveBooking = async (bookingId: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการชำระเงิน",
      text: "เมื่อตรวจสอบสลิปเรียบร้อยแล้ว ระบบจะเปลี่ยนสถานะเป็นชำระแล้ว",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการชำระ",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#166534",
    });

    if (!isConfirmed) return;

    const success = await handleConfirmPayment(bookingId);
    if (success && selectedBooking?.id === bookingId) {
      const detail = await getBookingById(bookingId).catch(() => null);
      if (detail) {
        setSelectedBooking(detail);
      } else {
        setSelectedBooking((current) => (current ? { ...current, payment_status: "paid" } : current));
      }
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

    if (!isConfirmed) return;

    const reason = typeof value === "string" ? value : undefined;
    const success = await handleCancel(bookingId, reason);

    if (success && selectedBooking?.id === bookingId) {
      const detail = await getBookingById(bookingId).catch(() => null);
      if (detail) {
        setSelectedBooking(detail);
      } else {
        setSelectedBooking((current) =>
          current
            ? {
                ...current,
                status: "cancelled",
                cancellation_reason: reason,
              }
            : current,
        );
      }
    }
  };

  return {
    loading,
    error,
    actionLoading,
    detailLoading,
    search,
    selectedBooking,
    pendingBookings,
    reviewedBookings,
    stats,
    setSearch,
    openBookingDetail,
    closeBookingDetail,
    approveBooking,
    cancelBooking,
  };
};
