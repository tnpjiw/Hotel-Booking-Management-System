import { X } from "lucide-react";
import type React from "react";
import type { Booking, BookingRoom } from "../../../shared/types/bookingTypes";
import type { Room } from "../../../shared/types/roomInventoryTypes";
import {
  formatCurrency,
  formatDate,
  STATUS_LABEL,
  type RoomAssignmentMap,
  type RoomAvailabilityReason,
} from "./bookingsPage.utils";

type GuestFormState = {
  guest_name: string;
  guest_email: string;
  guest_phone: string;
};

type BookingDetailsModalProps = {
  open: boolean;
  booking: Booking | null;
  actionLoading: boolean;
  guestForm: GuestFormState;
  roomAssignments: RoomAssignmentMap;
  onClose: () => void;
  onGuestFieldChange: (field: keyof GuestFormState, value: string) => void;
  onRoomAssignmentChange: (bookingRoomId: number, roomId: number) => void;
  onSubmitGuestUpdate: (event: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  onSubmitRoomUpdate: (room: BookingRoom) => void | Promise<void>;
  getRoomAvailabilityBreakdown: (room: BookingRoom) => {
    assignableRooms: Room[];
    unavailableRooms: RoomAvailabilityReason[];
  };
};

export const BookingDetailsModal = ({
  open,
  booking,
  actionLoading,
  guestForm,
  roomAssignments,
  onClose,
  onGuestFieldChange,
  onRoomAssignmentChange,
  onSubmitGuestUpdate,
  onSubmitRoomUpdate,
  getRoomAvailabilityBreakdown,
}: BookingDetailsModalProps) => {
  if (!open || !booking) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/40 p-4">
      <div className="flex min-h-full items-start justify-center py-2 sm:items-center">
        <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex shrink-0 flex-col gap-4 border-b border-gray-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold">รายละเอียดการจอง {booking.booking_code}</h2>
            <p className="text-sm text-gray-500">แก้ไขข้อมูลผู้เข้าพักและจัดการห้องพักในรายการนี้</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-gray-200 p-2 text-gray-500">
            <X size={16} />
          </button>
          </div>

          <div className="overflow-y-auto p-5 sm:p-6">
            <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl bg-[#FAF9F6] p-4 text-base sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <span className="block text-gray-400">เช็คอิน</span>
                <span className="font-semibold">{formatDate(booking.check_in)}</span>
              </div>
              <div>
                <span className="block text-gray-400">เช็คเอาท์</span>
                <span className="font-semibold">{formatDate(booking.check_out)}</span>
              </div>
              <div>
                <span className="block text-gray-400">สถานะ</span>
                <span className="font-semibold">{STATUS_LABEL[booking.status] ?? booking.status}</span>
              </div>
              <div>
                <span className="block text-gray-400">ยอดรวมสุทธิ</span>
                <span className="font-semibold">{formatCurrency(booking.total_price)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr,1fr]">
              <form onSubmit={onSubmitGuestUpdate} className="space-y-3 rounded-xl border border-gray-100 p-4">
                <h3 className="font-semibold">ข้อมูลผู้เข้าพัก</h3>
                <input
                  value={guestForm.guest_name}
                  onChange={(event) => onGuestFieldChange("guest_name", event.target.value)}
                  placeholder="ชื่อ-นามสกุล"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                />
                <input
                  type="email"
                  value={guestForm.guest_email}
                  onChange={(event) => onGuestFieldChange("guest_email", event.target.value)}
                  placeholder="อีเมล"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                />
                <input
                  value={guestForm.guest_phone}
                  onChange={(event) => onGuestFieldChange("guest_phone", event.target.value)}
                  placeholder="เบอร์โทรศัพท์"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                />
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-lg bg-[#3b2a14] px-5 py-3 text-base font-semibold text-white"
                >
                  อัปเดตข้อมูลผู้เข้าพัก
                </button>
              </form>

              <div className="rounded-xl border border-gray-100 p-4">
                <h3 className="mb-3 font-semibold">การจัดสรรห้องพัก</h3>
                <div className="space-y-3">
                  {(booking.booking_rooms ?? []).map((room) => {
                    const { assignableRooms, unavailableRooms } = getRoomAvailabilityBreakdown(room);

                    return (
                      <div key={room.id} className="rounded-lg border border-gray-100 p-3">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-xs font-medium text-gray-500">ID รายการ: #{room.id}</span>
                          <span className="text-gray-500">
                            {formatCurrency(room.price)} x {room.nights} คืน
                          </span>
                        </div>
                        <div className="mb-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                          <div className="rounded-lg bg-gray-50 px-3 py-2">
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gray-400">ประเภทห้อง</p>
                            <p className="mt-1 font-semibold text-[#3b2a14]">{room.room_type_name || "-"}</p>
                          </div>
                          <div className="rounded-lg bg-gray-50 px-3 py-2">
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gray-400">เลขห้องปัจจุบัน</p>
                            <p className="mt-1 font-semibold text-[#3b2a14]">{room.room_number || "-"}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <select
                            value={roomAssignments[room.id] ?? room.room_id}
                            onChange={(event) => onRoomAssignmentChange(room.id, Number(event.target.value))}
                            className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-base"
                            disabled={assignableRooms.length === 0}
                          >
                            {assignableRooms.length === 0 ? (
                              <option value="">ไม่มีห้องว่างที่เปลี่ยนได้</option>
                            ) : (
                              assignableRooms.map((option) => (
                                <option key={option.id} value={option.id}>
                                  {room.room_type_name ? `${room.room_type_name} - ` : ""}
                                  เลขห้อง: {option.room_number}
                                </option>
                              ))
                            )}
                          </select>
                          <button
                            type="button"
                            onClick={() => void onSubmitRoomUpdate(room)}
                            disabled={actionLoading || assignableRooms.length === 0}
                            className="rounded-lg border border-[#3b2a14] px-4 py-2 text-sm font-semibold text-[#3b2a14] transition-colors hover:bg-[#3b2a14] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            เปลี่ยนห้อง
                          </button>
                        </div>
                        {assignableRooms.length === 0 && (
                          <p className="mt-2 text-xs text-red-500">ไม่มีห้องประเภทเดียวกันที่ว่างในช่วงวันเข้าพักนี้</p>
                        )}
                        {unavailableRooms.length > 0 && (
                          <div className="mt-3 rounded-lg border border-[#eadfc4] bg-[#fcf8ee] px-3 py-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8f6f2c]">ห้องที่ยังเลือกไม่ได้</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {unavailableRooms.slice(0, 4).map((item) => (
                                <span
                                  key={`${room.id}-${item.room_number}-${item.reason}`}
                                  className="rounded-full bg-white px-3 py-1 text-xs text-gray-600"
                                >
                                  ห้อง {item.room_number}: {item.reason}
                                </span>
                              ))}
                            </div>
                            {unavailableRooms.length > 4 && (
                              <p className="mt-2 text-[11px] text-gray-500">และอีก {unavailableRooms.length - 4} ห้อง</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

