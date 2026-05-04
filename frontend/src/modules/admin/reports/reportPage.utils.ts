import type { Booking } from "../../../shared/types/bookingTypes";

export type ViewMode = "daily" | "monthly" | "yearly";

export type ChartItem = {
  key: string;
  label: string;
  amount: number;
  count: number;
};

export type ReportMetricCard = {
  label: string;
  value: string | number;
  sub: string;
  accent: string;
  icon: "landmark" | "wallet" | "receipt" | "check" | "ban" | "clock";
};

export type StatusBreakdownItem = {
  label: string;
  count: number;
  color: string;
};

export type PaymentBreakdownItem = {
  label: string;
  count: number;
  amount: number;
  color: string;
};

export const formatReportCurrency = (value: number) =>
  `฿${Number(value || 0).toLocaleString("th-TH")}`;

export const getPeriodKey = (date: Date, mode: ViewMode) => {
  if (mode === "daily") {
    return date.toISOString().slice(0, 10);
  }

  if (mode === "monthly") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }

  return String(date.getFullYear());
};

export const getPeriodLabel = (date: Date, mode: ViewMode) => {
  if (mode === "daily") {
    return date.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  }

  if (mode === "monthly") {
    return date.toLocaleDateString("th-TH", { month: "short", year: "2-digit" });
  }

  return date.toLocaleDateString("th-TH-u-ca-buddhist", { year: "numeric" });
};

export const buildRevenueData = (bookings: Booking[], mode: ViewMode): ChartItem[] => {
  const paidBookings = bookings.filter((booking) => booking.payment_status === "paid");
  const periodMap = new Map<string, ChartItem>();

  paidBookings.forEach((booking) => {
    const source = new Date(booking.payment_submitted_at || booking.created_at || booking.check_in);
    const key = getPeriodKey(source, mode);
    const current = periodMap.get(key);

    if (current) {
      current.amount += Number(booking.total_price || 0);
      current.count += 1;
      return;
    }

    periodMap.set(key, {
      key,
      label: getPeriodLabel(source, mode),
      amount: Number(booking.total_price || 0),
      count: 1,
    });
  });

  const sorted = Array.from(periodMap.values()).sort((left, right) => left.key.localeCompare(right.key));

  if (mode === "daily") return sorted.slice(-7);
  if (mode === "monthly") return sorted.slice(-12);
  return sorted.slice(-5);
};

export const downloadReportCsv = (bookings: Booking[]) => {
  const header = [
    "booking_code",
    "guest_name",
    "guest_email",
    "check_in",
    "check_out",
    "total_price",
    "payment_status",
    "status",
  ];

  const rows = bookings.map((booking) => [
    booking.booking_code,
    booking.guest_name,
    booking.guest_email,
    booking.check_in,
    booking.check_out,
    String(booking.total_price),
    booking.payment_status,
    booking.status,
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hotel-report-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

