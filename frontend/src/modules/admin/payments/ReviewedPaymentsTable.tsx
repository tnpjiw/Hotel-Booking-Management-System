import { Eye } from "lucide-react";
import type { Booking } from "../../../shared/types/bookingTypes";
import {
  formatBookingCurrency,
  formatBookingDate,
  formatBookingDateTime,
} from "../../../shared/utils/bookingDisplay";

type ReviewedPaymentsTableProps = {
  reviewedBookings: Booking[];
  onOpenBooking: (booking: Booking) => void;
};

const getReviewedByLabel = (booking: Booking) => {
  if (booking.payment_status === "paid") {
    return booking.payment_confirmed_by_name || "ไม่ระบุ";
  }

  return booking.cancelled_by_name || "ลูกค้า/ระบบ";
};

export const ReviewedPaymentsTable = ({ reviewedBookings, onOpenBooking }: ReviewedPaymentsTableProps) => (
  <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
    <div className="border-b border-gray-50 p-5 text-base font-bold">
      ประวัติการตรวจสอบล่าสุด
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-gray-50 bg-[#fcfcf9]/50 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
            <th className="p-4">รหัสจอง</th>
            <th className="p-4">ลูกค้า</th>
            <th className="p-4">ยอดรวม</th>
            <th className="p-4">เช็คอิน</th>
            <th className="p-4">ผลลัพธ์</th>
            <th className="p-4">ตรวจสอบโดย</th>
            <th className="p-4">อัปเดตล่าสุด</th>
            <th className="p-4 text-center">รายละเอียด</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {reviewedBookings.map((booking) => (
            <tr key={booking.id} className="border-b border-gray-50 transition-colors hover:bg-[#FAF9F6]">
              <td className="p-4 font-mono text-gray-400">{booking.booking_code}</td>
              <td className="p-4 font-bold">{booking.guest_name}</td>
              <td className="p-4 font-serif text-sm font-bold italic">
                {formatBookingCurrency(booking.total_price)}
              </td>
              <td className="p-4 text-gray-500">{formatBookingDate(booking.check_in)}</td>
              <td className="p-4">
                <span
                  className={`rounded px-2.5 py-1 text-xs font-bold ${
                    booking.payment_status === "paid"
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {booking.payment_status === "paid" ? "ชำระแล้ว" : "ยกเลิกการจอง"}
                </span>
              </td>
              <td className="p-4 text-gray-500">{getReviewedByLabel(booking)}</td>
              <td className="p-4 text-gray-400">
                {formatBookingDateTime(
                  booking.payment_confirmed_at ||
                    booking.cancelled_at ||
                    booking.payment_submitted_at ||
                    booking.created_at,
                )}
              </td>
              <td className="p-4 text-center">
                <button
                  type="button"
                  onClick={() => onOpenBooking(booking)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#3b2a14] transition-colors hover:bg-gray-50"
                >
                  <Eye size={14} /> ดูรายละเอียด
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
