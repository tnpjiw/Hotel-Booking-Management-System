import { CheckCircle2, Eye, Search, WalletCards, X } from "lucide-react";
import type { Booking } from "../../../shared/types/bookingTypes";
import {
  formatBookingCurrency,
  formatBookingDate,
  formatBookingDateTime,
  getBookingRoomQuantity,
  getBookingRoomTypeName,
} from "../../../shared/utils/bookingDisplay";
import { resolvePaymentSlipUrl } from "../../../shared/utils/imageUrl";

type PendingPaymentsGridProps = {
  search: string;
  loading: boolean;
  actionLoading: boolean;
  pendingBookings: Booking[];
  onSearchChange: (value: string) => void;
  onOpenBooking: (booking: Booking) => void;
  onApproveBooking: (bookingId: number) => Promise<void>;
  onCancelBooking: (bookingId: number) => Promise<void>;
};

export const PendingPaymentsGrid = ({
  search,
  loading,
  actionLoading,
  pendingBookings,
  onSearchChange,
  onOpenBooking,
  onApproveBooking,
  onCancelBooking,
}: PendingPaymentsGridProps) => (
  <div className="mb-10">
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <h3 className="text-sm font-bold">รายการรอตรวจสอบ</h3>
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="ค้นหารหัสจอง / ชื่อลูกค้า / อีเมล / เบอร์โทร"
          className="w-full rounded-lg border border-gray-200 py-2.5 pl-3 pr-8 text-sm outline-none lg:w-80"
        />
        <Search size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300" />
      </div>
    </div>

    {loading ? (
      <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center text-sm text-gray-400 shadow-sm">
        กำลังโหลดข้อมูล...
      </div>
    ) : pendingBookings.length === 0 ? (
      <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center text-sm text-gray-400 shadow-sm">
        ไม่มีรายการรออนุมัติ
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {pendingBookings.map((booking) => (
          <div
            key={booking.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
          >
            <div
              className="group relative flex cursor-pointer justify-center bg-[#f3ead8]/30 p-8"
              onClick={() => onOpenBooking(booking)}
            >
              <div className="flex min-h-[19rem] w-48 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-transform group-hover:scale-105">
                <div className="flex h-32 items-center justify-center overflow-hidden border-b bg-[#faf6ee]">
                  {booking.payment_slip_url ? (
                    <img
                      src={resolvePaymentSlipUrl(booking.id, booking.payment_slip_url)}
                      alt={`slip-${booking.booking_code}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-300">
                      <WalletCards size={22} />
                      <span className="text-xs font-medium">ยังไม่มีสลิป</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4 pb-5">
                  <div className="mb-3 flex items-center justify-between border-b pb-2 text-sm font-medium text-gray-500">
                    <span>{booking.booking_code}</span>
                    <WalletCards size={14} />
                  </div>
                  <p className="text-xs text-gray-400">ลูกค้า</p>
                  <p className="mb-3 text-sm font-bold leading-snug break-words text-[#3b2a14]">
                    {booking.guest_name}
                  </p>
                  <p className="text-xs text-gray-400">ห้องที่จอง</p>
                  <p className="mb-3 text-xs font-medium leading-snug break-words text-gray-500">
                    {getBookingRoomTypeName(booking)} / {getBookingRoomQuantity(booking)} ห้อง
                  </p>
                  <div className="mt-auto border-t border-dashed pt-3">
                    <p className="text-xs text-gray-400">ยอดที่ต้องชำระ</p>
                    <p className="mt-1 text-center text-xl leading-none font-serif font-bold italic text-[#3b2a14]">
                      {formatBookingCurrency(booking.total_price)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-[#3b2a14]/5 opacity-0 transition-opacity group-hover:opacity-100">
                <div className="rounded-full bg-white p-2 text-[#3b2a14] shadow-lg">
                  <Eye size={20} />
                </div>
              </div>
              <div className="absolute right-4 top-4 rounded border border-orange-100 bg-orange-50 px-2 py-0.5 text-[8px] font-bold uppercase text-orange-400">
                รอตรวจสอบ
              </div>
            </div>

            <div className="flex flex-1 flex-col border-t border-gray-50 p-5">
              <p className="mb-2 text-sm text-gray-500">
                เช็คอิน {formatBookingDate(booking.check_in)} - เช็คเอาท์ {formatBookingDate(booking.check_out)}
              </p>
              <h4 className="mb-1 text-sm font-bold">{booking.guest_email}</h4>
              <p className="mb-4 text-xs text-gray-400">
                ส่งสลิปเมื่อ {formatBookingDateTime(booking.payment_submitted_at || booking.created_at)}
              </p>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-sm text-gray-500">{formatBookingCurrency(booking.total_price)}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => void onApproveBooking(booking.id)}
                    disabled={actionLoading}
                    className="flex items-center gap-1 rounded-lg bg-green-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-700 disabled:opacity-60"
                  >
                    <CheckCircle2 size={12} /> ยืนยันชำระ
                  </button>
                  <button
                    onClick={() => void onCancelBooking(booking.id)}
                    disabled={actionLoading}
                    className="flex items-center gap-1 rounded-lg bg-red-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-950 disabled:opacity-60"
                  >
                    <X size={12} /> ยกเลิกจอง
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

