import { X } from "lucide-react";
import type { RoomType } from "../../../shared/types/roomCategoryTypes";
import type { CreateRoomData, Room } from "../../../shared/types/roomInventoryTypes";

type RoomInventoryFormModalProps = {
  isOpen: boolean;
  editId: number | null;
  form: CreateRoomData;
  roomTypes: RoomType[];
  saving: boolean;
  onClose: () => void;
  onSave: () => Promise<void>;
  onFieldChange: <K extends keyof CreateRoomData>(field: K, value: CreateRoomData[K]) => void;
};

export const RoomInventoryFormModal = ({
  isOpen,
  editId,
  form,
  roomTypes,
  saving,
  onClose,
  onSave,
  onFieldChange,
}: RoomInventoryFormModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2a14]/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl sm:max-w-lg">
        <div className="flex items-center justify-between border-b border-gray-100 bg-[#fbf9f4] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#3b2a14]">
            {editId ? "แก้ไขห้องพัก" : "เพิ่มห้องพักใหม่"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-black">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
              หมายเลขห้อง
            </label>
            <input
              type="text"
              value={form.room_number}
              onChange={(event) => onFieldChange("room_number", event.target.value)}
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 text-base focus:border-[#BFA054] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
              ประเภทห้อง
            </label>
            <select
              value={form.room_type_id}
              onChange={(event) => onFieldChange("room_type_id", Number(event.target.value))}
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-base focus:border-[#BFA054] focus:outline-none"
            >
              {roomTypes.map((roomType) => (
                <option key={roomType.id} value={roomType.id}>
                  {roomType.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
              สถานะ
            </label>
            <select
              value={form.status}
              onChange={(event) => onFieldChange("status", event.target.value as Room["status"])}
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-base focus:border-[#BFA054] focus:outline-none"
            >
              <option value="available">ว่าง</option>
              <option value="maintenance">ซ่อมบำรุง</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t bg-[#fbf9f4] p-6">
          <button onClick={onClose} className="px-6 py-3 text-base text-gray-500 hover:text-black">
            ยกเลิก
          </button>
          <button
            onClick={() => void onSave()}
            disabled={saving}
            className="rounded-xl bg-[#BFA054] px-8 py-3 text-base font-semibold text-white transition-all hover:bg-[#a68a44] disabled:opacity-50"
          >
            {saving ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>
    </div>
  );
};

