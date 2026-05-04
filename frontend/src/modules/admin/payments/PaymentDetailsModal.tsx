import { CheckCircle2, Clock, WalletCards, X } from "lucide-react";
import type { Booking } from "../../../shared/types/bookingTypes";
import {
  bookingStatusLabelMap,
  formatBookingCurrency,
  formatBookingDate,
  formatBookingDateTime,
  getBookingRoomQuantity,
  getBookingRoomTypeName,
} from "../../../shared/utils/bookingDisplay";
import { resolvePaymentSlipUrl } from "../../../shared/utils/imageUrl";

type PaymentDetailsModalProps = {
  booking: Booking | null;
  actionLoading: boolean;
  detailLoading: boolean;
  onClose: () => void;
  onApprove: (bookingId: number) => Promise<void>;
  onCancel: (bookingId: number) => Promise<void>;
};

export const PaymentDetailsModal = ({
  booking,
  actionLoading,
  detailLoading,
  onClose,
  onApprove,
  onCancel,
}: PaymentDetailsModalProps) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#3b2a14]/60 p-4 backdrop-blur-sm">
      <div className="flex min-h-full items-start justify-center py-2 sm:items-center">
        <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl xl:flex-row">
          <div className="overflow-y-auto border-b border-gray-100 bg-[#f3ead8]/40 p-6 sm:p-8 lg:p-10 xl:w-1/2 xl:border-b-0 xl:border-r">
            <div className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
              <div className="flex max-h-[32rem] min-h-[20rem] items-center justify-center overflow-hidden bg-[#faf6ee]">
                {booking.payment_slip_url ? (
                  <img
                    src={resolvePaymentSlipUrl(booking.id, booking.payment_slip_url)}
                    alt={`payment-slip-${booking.booking_code}`}
                    className="max-h-[32rem] w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-300">
                    <WalletCards size={30} />
                    <p className="text-sm font-medium">ลูกค้ายังไม่ได้แนบสลิป</p>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="mb-6 flex flex-col items-center text-[#3b2a14]">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#3b2a14] text-white shadow-lg">
                    <WalletCards size={24} />
                  </div>
                  <h5 className="mb-1 text-lg font-bold">รายละเอียดการชำระเงิน</h5>
                  <p className="text-xs text-gray-400">{booking.booking_code}</p>
                </div>

                <div className="space-y-4 border-t border-dashed pt-6 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">ลูกค้า</span>
                    <span className="text-right font-bold">{booking.guest_name}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">อีเมล</span>
                    <span className="text-right font-bold break-all">{booking.guest_email}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">เบอร์โทร</span>
                    <span className="text-right font-bold">{booking.guest_phone || "-"}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">ประเภทห้อง</span>
                    <span className="text-right font-bold">{getBookingRoomTypeName(booking)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">จำนวนห้อง</span>
                    <span className="text-right font-bold">{getBookingRoomQuantity(booking)} ห้อง</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">ส่งสลิปเมื่อ</span>
                    <span className="text-right font-bold">{formatBookingDateTime(booking.payment_submitted_at)}</span>
                  </div>
                  <div className="flex items-center justify-between border-y border-dashed py-4">
                    <span className="text-xs font-bold">ยอดชำระ</span>
                    <span className="text-xl font-serif font-bold italic">
                      {formatBookingCurrency(booking.total_price)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-gray-400">เข้าพัก</span>
                    <span className="text-right font-bold">
                      {formatBookingDate(booking.check_in)} - {formatBookingDate(booking.check_out)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-6 sm:p-8 lg:p-10 xl:w-1/2">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-2xl font-bold">จัดการรายการชำระ</h3>
                <p className="truncate text-sm font-bold italic text-[#BFA054]">{booking.booking_code}</p>
              </div>
              <button
                onClick={onClose}
                className="shrink-0 rounded-full p-2 text-gray-400 transition-all hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl bg-gray-50 p-6 text-sm text-gray-500">
                กำลังโหลดรายละเอียดรายการจอง...
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-4 rounded-2xl bg-gray-50 p-4">
                      <div className="rounded-lg bg-white p-2 text-gray-400 shadow-sm">
                        <Clock size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                          วันที่สร้างรายการ
                        </p>
                        <p className="text-sm font-bold text-[#3b2a14]">
                          {formatBookingDateTime(booking.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-gray-50 p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                        สถานะปัจจุบัน
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-500">
                          {booking.payment_status === "paid" ? "ชำระแล้ว" : "รอตรวจสอบสลิป"}
                        </span>
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-500">
                          {bookingStatusLabelMap[booking.status] || booking.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">ผู้จอง</p>
                      <p className="text-sm font-semibold text-[#3b2a14]">{booking.guest_name}</p>
                      <p className="mt-1 break-all text-sm text-gray-500">{booking.guest_email}</p>
                      <p className="mt-1 text-sm text-gray-500">{booking.guest_phone || "-"}</p>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">รายละเอียดการเข้าพัก</p>
                      <p className="text-sm font-semibold text-[#3b2a14]">{getBookingRoomTypeName(booking)}</p>
                      <p className="mt-1 text-sm text-gray-500">{getBookingRoomQuantity(booking)} ห้อง</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatBookingDate(booking.check_in)} - {formatBookingDate(booking.check_out)}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">ยืนยันการชำระโดย</p>
                      <p className="text-sm font-semibold text-[#3b2a14]">
                        {booking.payment_confirmed_by_name || "-"}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatBookingDateTime(booking.payment_confirmed_at)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">ยกเลิกรายการโดย</p>
                      <p className="text-sm font-semibold text-[#3b2a14]">
                        {booking.cancelled_by_name || (booking.status === "cancelled" ? "ลูกค้า/ระบบ" : "-")}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatBookingDateTime(booking.cancelled_at)}
                      </p>
                    </div>
                  </div>

                  {booking.booking_rooms && booking.booking_rooms.length > 0 && (
                    <div className="rounded-2xl border border-gray-100 bg-white p-4">
                      <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">ห้องที่จัดสรรแล้ว</p>
                      <div className="space-y-2">
                        {booking.booking_rooms.map((room) => (
                          <div key={room.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm">
                            <div>
                              <p className="font-semibold text-[#3b2a14]">{room.room_type_name || getBookingRoomTypeName(booking)}</p>
                              <p className="text-gray-500">ห้อง {room.room_number || room.room_id}</p>
                            </div>
                            <div className="text-right text-gray-500">
                              <p>{formatBookingCurrency(room.price)}</p>
                              <p>{room.nights} คืน</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {booking.cancellation_reason && (
                    <div className="rounded-2xl bg-red-50 p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-red-400">
                        เหตุผลการยกเลิก
                      </p>
                      <p className="text-sm font-medium text-red-700">{booking.cancellation_reason}</p>
                    </div>
                  )}
                </div>

                {booking.payment_status !== "paid" && booking.status !== "cancelled" && (
                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <button
                      onClick={() => void onApprove(booking.id)}
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 font-bold text-white shadow-lg shadow-green-100 transition-all hover:bg-green-700 disabled:opacity-60"
                    >
                      <CheckCircle2 size={20} /> ยืนยันการชำระ
                    </button>
                    <button
                      onClick={() => void onCancel(booking.id)}
                      disabled={actionLoading}
                      className="flex items-center justify-center gap-2 rounded-2xl border-2 border-red-900 py-4 font-bold text-red-900 transition-all hover:bg-red-50 disabled:opacity-60"
                    >
                      <X size={20} /> ยกเลิกการจอง
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
