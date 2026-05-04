import { X } from "lucide-react";
import type React from "react";
import type { CreateBookingData } from "../../../shared/types/bookingTypes";
import type { RoomType } from "../../../shared/types/roomCategoryTypes";
import { formatCurrency } from "./bookingsPage.utils";

type CreateBookingModalProps = {
  open: boolean;
  form: CreateBookingData;
  roomTypes: RoomType[];
  nights: number;
  actionLoading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  onChange: <K extends keyof CreateBookingData>(field: K, value: CreateBookingData[K]) => void;
};

export const CreateBookingModal = ({
  open,
  form,
  roomTypes,
  nights,
  actionLoading,
  onClose,
  onSubmit,
  onChange,
}: CreateBookingModalProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/40 p-4">
      <div className="flex min-h-full items-start justify-center py-2 sm:items-center">
        <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex shrink-0 flex-col gap-4 border-b border-gray-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold">เพิ่มรายการจอง</h2>
            <p className="text-sm text-gray-500">ระบบจะคำนวณจำนวนคืนจากวันเช็คอินและวันเช็คเอาท์ให้อัตโนมัติ</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-gray-200 p-2 text-gray-500">
            <X size={16} />
          </button>
          </div>

          <div className="overflow-y-auto p-5 sm:p-6">
            <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={onSubmit}>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">ชื่อลูกค้า</label>
                <input
                  value={form.guest_name}
                  onChange={(event) => onChange("guest_name", event.target.value)}
                  placeholder="ชื่อลูกค้า"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">อีเมล</label>
                <input
                  type="email"
                  value={form.guest_email}
                  onChange={(event) => onChange("guest_email", event.target.value)}
                  placeholder="อีเมล"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">เบอร์โทรศัพท์</label>
                <input
                  value={form.guest_phone}
                  onChange={(event) => onChange("guest_phone", event.target.value)}
                  placeholder="เบอร์โทรศัพท์"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">ประเภทห้องพัก</label>
                <select
                  value={form.room_type_id || ""}
                  onChange={(event) => onChange("room_type_id", Number(event.target.value))}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                >
                  <option value="">เลือกประเภทห้องพัก</option>
                  {roomTypes.map((roomType) => (
                    <option key={roomType.id} value={roomType.id}>
                      {roomType.name} ({formatCurrency(roomType.price)}/คืน)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">วันเช็คอิน</label>
                <input
                  type="date"
                  value={form.check_in}
                  onChange={(event) => onChange("check_in", event.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">วันเช็คเอาท์</label>
                <input
                  type="date"
                  value={form.check_out}
                  onChange={(event) => onChange("check_out", event.target.value)}
                  min={form.check_in || undefined}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">จำนวนห้อง</label>
                <input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(event) => onChange("quantity", Number(event.target.value) || 1)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">จำนวนคืน</label>
                <div className="flex h-12 items-center rounded-lg border border-gray-200 bg-gray-50 px-4 text-base font-medium text-[#3b2a14]">
                  {nights > 0 ? `${nights} คืน` : "ระบบจะคำนวณหลังเลือกวัน"}
                </div>
              </div>

              <div className="col-span-2 rounded-lg border border-[#BFA054]/30 bg-[#fcf8ee] px-4 py-3 text-sm text-gray-600">
                ราคาจะถูกคำนวณจากประเภทห้อง x จำนวนคืน x จำนวนห้อง โดย backend จะจัดสรรห้องว่างให้อัตโนมัติ
              </div>

              <div className="col-span-2 flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-5 py-3 text-base font-medium">
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || nights <= 0}
                  className="rounded-lg bg-[#3b2a14] px-5 py-3 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  บันทึกการจอง
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

