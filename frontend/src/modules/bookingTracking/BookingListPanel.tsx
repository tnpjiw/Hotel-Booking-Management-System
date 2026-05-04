import { ReceiptText, UserRound } from "lucide-react";
import type { Booking } from "../../shared/types/bookingTypes";
import {
  bookingStatusLabelMap,
  formatBookingCurrency,
  formatBookingDate,
  getBookingRoomQuantity,
  getBookingRoomTypeName,
  paymentStatusLabelMap,
} from "../../shared/utils/bookingDisplay";

type BookingListPanelProps = {
  isGuestMode: boolean;
  listLoading: boolean;
  bookings: Booking[];
  selectedBookingId: number | null;
  onSelectBooking: (booking: Booking) => void;
};

export const BookingListPanel = ({
  isGuestMode,
  listLoading,
  bookings,
  selectedBookingId,
  onSelectBooking,
}: BookingListPanelProps) => (
  <>
    <div className="mb-4 flex items-center gap-3">
      <div className="rounded-2xl bg-[#fcf8ef] p-3 text-[#BFA054] shadow-sm">
        {isGuestMode ? <UserRound size={20} /> : <ReceiptText size={20} />}
      </div>
      <div>
        <h2 className="text-base font-bold text-[#261A0D]">
          {isGuestMode ? "รายการจองของ Guest" : "รายการจองของฉัน"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {isGuestMode
            ? "แสดงรายการที่ค้นหาไว้และรายการจองแบบ guest ของเบราว์เซอร์เครื่องนี้"
            : "แสดงรายการจองทั้งหมดของบัญชีนี้จากระบบจริง"}
        </p>
      </div>
    </div>

    {listLoading ? (
      <div className="rounded-2xl bg-[#fcf8ef] px-4 py-10 text-center text-sm text-gray-400">
        กำลังโหลดรายการจอง...
      </div>
    ) : bookings.length === 0 ? (
      <div className="rounded-2xl bg-[#fcf8ef] px-4 py-10 text-center text-sm text-gray-400">
        {isGuestMode
          ? "ยังไม่มีรายการจองในเครื่องนี้ ลองค้นหาด้วยรหัสการจองและอีเมลได้เลย"
          : "ยังไม่มีรายการจองในบัญชีนี้"}
      </div>
    ) : (
      <div className="space-y-3">
        {bookings.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectBooking(item)}
            className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${
              selectedBookingId === item.id
                ? "border-[#BFA054] bg-[#fffdf8] shadow-sm"
                : "border-gray-100 bg-white hover:border-[#eadfc4]"
            }`}
          >
            <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BFA054]">
                  {item.booking_code}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#261A0D]">
                  {formatBookingDate(item.check_in)} - {formatBookingDate(item.check_out)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {getBookingRoomTypeName(item)} / {getBookingRoomQuantity(item)} ห้อง
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#261A0D]/5 px-3 py-1 text-xs font-semibold text-[#261A0D]">
                  {bookingStatusLabelMap[item.status] || item.status}
                </span>
                <span className="rounded-full bg-[#BFA054]/15 px-3 py-1 text-xs font-semibold text-[#8f6f2c]">
                  {paymentStatusLabelMap[item.payment_status] || item.payment_status}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>{item.guest_name}</span>
              <span className="font-semibold text-[#261A0D]">{formatBookingCurrency(item.total_price)}</span>
            </div>
          </button>
        ))}
      </div>
    )}
  </>
);

