import { BedDouble, Plus, Trash2 } from "lucide-react";
import type { BookingItemInput, CreateBookingData } from "../../shared/types/bookingTypes";
import type { RoomType } from "../../shared/types/roomCategoryTypes";

type CustomerBookingFormSectionProps = {
  userName?: string;
  roomTypes: RoomType[];
  loading: boolean;
  saving: boolean;
  form: CreateBookingData;
  nights: number;
  canAddMoreRoomTypes: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void> | void;
  onBack: () => void;
  onFieldChange: <K extends keyof CreateBookingData>(field: K, value: CreateBookingData[K]) => void;
  onBookingItemChange: (index: number, field: keyof BookingItemInput, value: number) => void;
  onAddBookingItem: () => void;
  onRemoveBookingItem: (index: number) => void;
};

export const CustomerBookingFormSection = ({
  userName,
  roomTypes,
  loading,
  saving,
  form,
  nights,
  canAddMoreRoomTypes,
  onSubmit,
  onBack,
  onFieldChange,
  onBookingItemChange,
  onAddBookingItem,
  onRemoveBookingItem,
}: CustomerBookingFormSectionProps) => {
  const bookingItems = form.booking_items || [];
  const selectedRoomTypeIds = bookingItems.map((item) => item.room_type_id).filter((roomTypeId) => roomTypeId > 0);

  return (
    <section className="rounded-[2rem] border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.3em] text-[#BFA054]">
        Reservation
      </p>
      <h1 className="mb-6 text-2xl font-serif text-[#261A0D] sm:text-3xl">จองห้องพัก</h1>

      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-600">ชื่อผู้จอง</label>
          <input
            value={form.guest_name}
            onChange={(event) => onFieldChange("guest_name", event.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
            required
          />
          {userName && (
            <p className="mt-2 text-xs text-gray-500">
              ระบบดึงข้อมูลจากบัญชีที่ล็อกอินอยู่ให้แล้ว และยังแก้ไขได้หากต้องการจองให้ผู้อื่น
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">อีเมล</label>
          <input
            type="email"
            value={form.guest_email}
            onChange={(event) => onFieldChange("guest_email", event.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">เบอร์โทรศัพท์</label>
          <input
            value={form.guest_phone}
            onChange={(event) => onFieldChange("guest_phone", event.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">วันเช็คอิน</label>
          <input
            type="date"
            value={form.check_in}
            onChange={(event) => onFieldChange("check_in", event.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">วันเช็คเอาท์</label>
          <input
            type="date"
            min={form.check_in || undefined}
            value={form.check_out}
            onChange={(event) => onFieldChange("check_out", event.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
            required
          />
        </div>

        <div className="sm:col-span-2 rounded-[1.5rem] border border-[#eadfc4] bg-[#fcf8ef] p-4 sm:p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="rounded-2xl bg-white p-3 text-[#BFA054] shadow-sm">
              <BedDouble size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#261A0D]">เลือกประเภทห้องพัก</h3>
              <p className="mt-1 text-sm text-gray-500">
                คุณสามารถรวมหลายประเภทห้องไว้ในรายการจองเดียวได้ ระบบจะจัดสรรห้องว่างให้อัตโนมัติตามจำนวนที่เลือก
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {bookingItems.map((item, index) => {
              const availableRoomTypes = roomTypes.filter(
                (roomType) => roomType.id === item.room_type_id || !selectedRoomTypeIds.includes(roomType.id),
              );

              return (
                <div
                  key={`${index}-${item.room_type_id || "empty"}`}
                  className="grid gap-3 rounded-[1.25rem] border border-white/70 bg-white p-4 sm:grid-cols-[minmax(0,1fr),140px,auto] sm:items-end"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-600">ประเภทห้องพัก</label>
                    <select
                      value={item.room_type_id || ""}
                      onChange={(event) =>
                        onBookingItemChange(index, "room_type_id", Number(event.target.value) || 0)
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
                      required
                      disabled={loading}
                    >
                      <option value="">เลือกประเภทห้องพัก</option>
                      {availableRoomTypes.map((roomType) => (
                        <option key={roomType.id} value={roomType.id}>
                          {roomType.name} (฿{roomType.price.toLocaleString()}/คืน)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-600">จำนวนห้อง</label>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) =>
                        onBookingItemChange(index, "quantity", Number(event.target.value) || 1)
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
                      required
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveBookingItem(index)}
                    disabled={bookingItems.length === 1}
                    className="inline-flex h-[50px] items-center justify-center rounded-xl border border-red-100 px-4 text-sm font-semibold text-red-600 transition-all hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              {nights > 0 ? `จำนวนคืนรวม ${nights} คืน` : "เลือกรอบเข้าพักก่อน ระบบจะคำนวณจำนวนคืนให้อัตโนมัติ"}
            </p>
            <button
              type="button"
              onClick={onAddBookingItem}
              disabled={!canAddMoreRoomTypes}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d8c59b] bg-white px-4 py-3 text-sm font-semibold text-[#8f6f2c] transition-all hover:bg-[#f8f2e4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} /> เพิ่มประเภทห้อง
            </button>
          </div>
        </div>

        <div className="sm:col-span-2 rounded-[1.5rem] border border-[#eadfc4] bg-[#fcf8ef] p-4 sm:p-5">
          <h3 className="text-base font-bold text-[#261A0D]">ชำระเงินภายหลังได้</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            หลังจากสร้างรายการจองแล้ว คุณสามารถกลับไปแนบสลิปการชำระเงินในหน้าติดตามการจองได้ทันที
            ระบบจะบันทึกรายการจองไว้ก่อนและให้แอดมินตรวจสอบการชำระเงินภายหลัง
          </p>
        </div>

        <div className="mt-2 flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600"
          >
            ย้อนกลับ
          </button>
          <button
            type="submit"
            disabled={saving || loading}
            className="rounded-xl bg-[#3b2a14] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "กำลังบันทึก..." : "ยืนยันการจอง"}
          </button>
        </div>
      </form>
    </section>
  );
};
