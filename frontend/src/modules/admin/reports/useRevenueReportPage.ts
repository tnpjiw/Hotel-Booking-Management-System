import { useMemo, useState } from "react";
import { useBooking } from "../../../shared/hooks/useBooking";
import {
  buildRevenueData,
  formatReportCurrency,
  type PaymentBreakdownItem,
  type ReportMetricCard,
  type StatusBreakdownItem,
  type ViewMode,
} from "./reportPage.utils";

export const useRevenueReportPage = () => {
  const { bookings, loading, error } = useBooking();
  const [viewMode, setViewMode] = useState<ViewMode>("monthly");

  const revenueData = useMemo(() => buildRevenueData(bookings, viewMode), [bookings, viewMode]);
  const maxAmount = Math.max(...revenueData.map((item) => item.amount), 1);

  const metrics = useMemo(() => {
    const totalBookings = bookings.length;
    const paidBookings = bookings.filter((booking) => booking.payment_status === "paid");
    const pendingBookings = bookings.filter(
      (booking) => booking.payment_status === "pending" && booking.status !== "cancelled",
    );
    const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled");
    const completedBookings = bookings.filter((booking) => booking.status === "completed");
    const checkedInBookings = bookings.filter((booking) => booking.status === "checked_in");

    const paidRevenue = paidBookings.reduce(
      (sum, booking) => sum + Number(booking.total_price || 0),
      0,
    );
    const pendingRevenue = pendingBookings.reduce(
      (sum, booking) => sum + Number(booking.total_price || 0),
      0,
    );

    return {
      totalBookings,
      paidBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      checkedInBookings,
      paidRevenue,
      pendingRevenue,
      averagePaidBooking: paidBookings.length > 0 ? paidRevenue / paidBookings.length : 0,
      cancellationRate: totalBookings > 0 ? (cancelledBookings.length / totalBookings) * 100 : 0,
      conversionRate: totalBookings > 0 ? (paidBookings.length / totalBookings) * 100 : 0,
    };
  }, [bookings]);

  const metricCards = useMemo<ReportMetricCard[]>(
    () => [
      {
        label: "รายได้ชำระแล้ว",
        value: formatReportCurrency(metrics.paidRevenue),
        sub: `${metrics.paidBookings.length} รายการ`,
        icon: "landmark",
        accent: "border-l-[#BFA054]",
      },
      {
        label: "ยอดรอตรวจสอบ",
        value: formatReportCurrency(metrics.pendingRevenue),
        sub: `${metrics.pendingBookings.length} รายการ`,
        icon: "wallet",
        accent: "border-l-orange-400",
      },
      {
        label: "ค่าเฉลี่ยต่อรายการ",
        value: formatReportCurrency(metrics.averagePaidBooking),
        sub: "เฉพาะรายการชำระแล้ว",
        icon: "receipt",
        accent: "border-l-green-600",
      },
      {
        label: "อัตราชำระสำเร็จ",
        value: `${metrics.conversionRate.toFixed(1)}%`,
        sub: `${metrics.totalBookings} รายการทั้งหมด`,
        icon: "check",
        accent: "border-l-blue-500",
      },
      {
        label: "อัตรายกเลิก",
        value: `${metrics.cancellationRate.toFixed(1)}%`,
        sub: `${metrics.cancelledBookings.length} รายการ`,
        icon: "ban",
        accent: "border-l-rose-500",
      },
      {
        label: "ผู้เข้าพักปัจจุบัน",
        value: metrics.checkedInBookings.length,
        sub: `${metrics.completedBookings.length} รายการเข้าพักเสร็จแล้ว`,
        icon: "clock",
        accent: "border-l-slate-500",
      },
    ],
    [metrics],
  );

  const statusBreakdown = useMemo<StatusBreakdownItem[]>(
    () => [
      {
        label: "จองแล้ว",
        count: bookings.filter((booking) => booking.status === "booked").length,
        color: "bg-amber-400",
      },
      {
        label: "เช็คอินแล้ว",
        count: metrics.checkedInBookings.length,
        color: "bg-blue-500",
      },
      {
        label: "เข้าพักเสร็จสิ้น",
        count: metrics.completedBookings.length,
        color: "bg-emerald-500",
      },
      {
        label: "ยกเลิก",
        count: metrics.cancelledBookings.length,
        color: "bg-rose-500",
      },
    ],
    [bookings, metrics],
  );

  const paymentBreakdown = useMemo<PaymentBreakdownItem[]>(
    () => [
      {
        label: "ชำระแล้ว",
        count: metrics.paidBookings.length,
        amount: metrics.paidRevenue,
        color: "bg-green-600",
      },
      {
        label: "รอตรวจสอบ",
        count: metrics.pendingBookings.length,
        amount: metrics.pendingRevenue,
        color: "bg-orange-400",
      },
    ],
    [metrics],
  );

  const recentPaidBookings = useMemo(
    () =>
      [...metrics.paidBookings]
        .sort((left, right) => {
          const leftDate = new Date(left.payment_submitted_at || left.created_at || left.check_in).getTime();
          const rightDate = new Date(right.payment_submitted_at || right.created_at || right.check_in).getTime();
          return rightDate - leftDate;
        })
        .slice(0, 6),
    [metrics],
  );

  const topRevenuePeriods = useMemo(
    () => [...revenueData].sort((left, right) => right.amount - left.amount).slice(0, 5),
    [revenueData],
  );

  return {
    bookings,
    loading,
    error,
    viewMode,
    revenueData,
    maxAmount,
    metrics,
    metricCards,
    statusBreakdown,
    paymentBreakdown,
    recentPaidBookings,
    topRevenuePeriods,
    setViewMode,
  };
};
