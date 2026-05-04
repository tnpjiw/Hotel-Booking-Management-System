import {
  BadgeCheck,
  Ban,
  CalendarDays,
  Clock3,
  CreditCard,
  Mail,
  Phone,
  ReceiptText,
  UploadCloud,
} from "lucide-react";
import type { Booking } from "../../shared/types/bookingTypes";
import {
  bookingStatusLabelMap,
  formatBookingCurrency,
  formatBookingDate,
  formatBookingDateTime,
  getBookingRoomQuantity,
  getBookingRoomTypeName,
  paymentStatusLabelMap,
} from "../../shared/utils/bookingDisplay";
import { resolvePaymentSlipUrl } from "../../shared/utils/imageUrl";

type BookingDetailsPanelProps = {
  booking: Booking | null;
  isGuestMode: boolean;
  canCancel: boolean;
  canUploadSlip: boolean;
  loading: boolean;
  slipSubmitting: boolean;
  onCancelBooking: () => Promise<void>;
  onPaymentSlipUpload: (file?: File | null) => Promise<void>;
};

export const BookingDetailsPanel = ({
  booking,
  isGuestMode,
  canCancel,
  canUploadSlip,
  loading,
  slipSubmitting,
  onCancelBooking,
  onPaymentSlipUpload,
}: BookingDetailsPanelProps) => {
  if (!booking) {
    return (
      <div className="flex min-h-105 flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-[#dfd4bd] bg-[#fcf8ef] px-6 text-center">
        <div className="mb-4 rounded-full bg-white p-4 text-[#BFA054] shadow-sm">
          <ReceiptText size={24} />
        </div>
        <h2 className="text-xl font-bold text-[#261A0D]">ยังไม่มีรายการที่เลือก</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-500">
          เลือกรายการจองจากด้านซ้ายเพื่อดูสถานะการเข้าพัก สถานะการชำระเงิน และรายละเอียดของรายการนั้น
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-[1.75rem] bg-[#261A0D] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#f0dba5]">Booking Code</p>
          <h2 className="mt-2 font-serif text-3xl">{booking.booking_code}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
            {bookingStatusLabelMap[booking.status] || booking.status}
          </span>
          <span className="rounded-full bg-[#BFA054] px-4 py-1.5 text-xs font-semibold text-[#261A0D]">
            {paymentStatusLabelMap[booking.payment_status] || booking.payment_status}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <ReceiptText size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">ประเภทห้อง</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">{getBookingRoomTypeName(booking)}</p>
        </div>
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <BadgeCheck size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">จำนวนห้อง</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">{getBookingRoomQuantity(booking)} ห้อง</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <CalendarDays size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">ช่วงเข้าพัก</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">
            {formatBookingDate(booking.check_in)} - {formatBookingDate(booking.check_out)}
          </p>
        </div>
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <CreditCard size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">ยอดรวม</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">{formatBookingCurrency(booking.total_price)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <Clock3 size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">สร้างรายการเมื่อ</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">{formatBookingDateTime(booking.created_at)}</p>
        </div>
        <div className="rounded-3xl border border-gray-100 bg-[#faf8f2] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#8f6f2c]">
            <CreditCard size={16} />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">สถานะล่าสุด</p>
          </div>
          <p className="text-sm font-semibold text-[#261A0D]">
            {paymentStatusLabelMap[booking.payment_status] || booking.payment_status} / {bookingStatusLabelMap[booking.status] || booking.status}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-5">
        <h3 className="mb-4 text-lg font-bold text-[#261A0D]">ข้อมูลผู้จอง</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-center gap-2"><BadgeCheck size={15} className="text-[#BFA054]" /> {booking.guest_name}</div>
          <div className="flex items-center gap-2"><Mail size={15} className="text-[#BFA054]" /> {booking.guest_email}</div>
          <div className="flex items-center gap-2"><Phone size={15} className="text-[#BFA054]" /> {booking.guest_phone || "-"}</div>
        </div>
      </div>

      {canUploadSlip && (
        <div className="rounded-3xl border border-[#eadfc4] bg-[#fcf8ef] p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="rounded-2xl bg-white p-3 text-[#BFA054] shadow-sm">
              <UploadCloud size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#261A0D]">อัปโหลดสลิปการชำระเงิน</h3>
              <p className="mt-1 text-sm text-gray-500">
                {booking.payment_slip_url
                  ? "หากต้องการ คุณสามารถอัปโหลดสลิปใหม่เพื่อแทนที่สลิปเดิมได้จนกว่าแอดมินจะยืนยันการชำระเงิน"
                  : "รายการนี้ยังไม่ได้แนบสลิป คุณสามารถชำระเงินและส่งสลิปกลับมาในหน้านี้ได้เลย"}
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-3 rounded-[1.25rem] border border-dashed border-[#d8c59b] bg-white px-5 py-4 text-center transition-all hover:bg-[#f8f2e4]">
            <UploadCloud size={18} className="text-[#BFA054]" />
            <span className="text-sm font-semibold text-[#3b2a14]">
              {slipSubmitting ? "กำลังอัปโหลดสลิป..." : booking.payment_slip_url ? "อัปโหลดสลิปใหม่" : "เลือกสลิปการชำระเงิน"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={slipSubmitting}
              onChange={(event) => {
                void onPaymentSlipUpload(event.target.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
          </label>

          <p className="mt-3 text-xs text-gray-500">
            รองรับไฟล์ JPG, PNG, WEBP และ GIF ขนาดไม่เกิน 5 MB
          </p>
        </div>
      )}

      {booking.payment_slip_url && !isGuestMode && (
        <div className="rounded-3xl border border-gray-100 bg-white p-5">
          <h3 className="mb-4 text-lg font-bold text-[#261A0D]">สลิปการชำระเงิน</h3>
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-[#faf8f2]">
            <img
              src={resolvePaymentSlipUrl(booking.id, booking.payment_slip_url)}
              alt={`payment-slip-${booking.booking_code}`}
              className="mx-auto max-h-88 w-full object-contain sm:max-h-112 lg:max-h-112"
            />
          </div>
          <p className="mt-3 text-sm text-gray-500">
            ส่งสลิปเมื่อ {formatBookingDateTime(booking.payment_submitted_at)}
          </p>
        </div>
      )}

      {booking.payment_slip_url && isGuestMode && (
        <div className="rounded-3xl border border-amber-100 bg-amber-50 p-5">
          <h3 className="mb-2 text-lg font-bold text-amber-800">สลิปการชำระเงิน</h3>
          <p className="text-sm text-amber-700">
            ระบบซ่อนภาพสลิปไว้เพื่อความปลอดภัย และจะแสดงได้เฉพาะบัญชีที่เข้าสู่ระบบและผูกกับรายการจองนี้ หรือฝั่งแอดมินเท่านั้น
          </p>
          <p className="mt-2 text-sm text-amber-700">
            {booking.payment_submitted_at
              ? `ส่งสลิปล่าสุดเมื่อ ${formatBookingDateTime(booking.payment_submitted_at)}`
              : "สามารถแนบสลิปใหม่จากส่วนอัปโหลดด้านบนได้"}
          </p>
        </div>
      )}

      {booking.cancellation_reason && (
        <div className="rounded-3xl border border-red-100 bg-red-50 p-5">
          <h3 className="mb-2 text-lg font-bold text-red-700">เหตุผลการยกเลิก</h3>
          <p className="text-sm text-red-600">{booking.cancellation_reason}</p>
        </div>
      )}

      {canCancel && (
        <button
          type="button"
          onClick={() => void onCancelBooking()}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition-all hover:bg-red-100 disabled:opacity-60"
        >
          <Ban size={16} /> ยกเลิกการจองนี้
        </button>
      )}
    </div>
  );
};
