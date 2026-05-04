import { DoorOpen, Edit3, Search, Trash2 } from "lucide-react";
import type { Room } from "../../../shared/types/roomInventoryTypes";

const roomStatusDot: Record<Room["status"], string> = {
  available: "bg-green-500",
  maintenance: "bg-orange-400",
};

const roomStatusLabel: Record<Room["status"], string> = {
  available: "ว่าง",
  maintenance: "ซ่อมบำรุง",
};

type RoomInventoryTableProps = {
  loading: boolean;
  search: string;
  rooms: Room[];
  onSearchChange: (value: string) => void;
  onOpenAdd: () => void;
  onOpenEdit: (room: Room) => void;
  onDelete: (id: number) => Promise<void>;
  getRoomTypeName: (roomTypeId: number) => string;
};

export const RoomInventoryTable = ({
  loading,
  search,
  rooms,
  onSearchChange,
  onOpenAdd,
  onOpenEdit,
  onDelete,
  getRoomTypeName,
}: RoomInventoryTableProps) => (
  <>
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-gray-400">รายละเอียด</p>
        <h2 className="text-2xl font-bold">รายการห้องพักทั้งหมด</h2>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหาเลขห้อง..."
            className="w-full min-w-[14rem] rounded-xl border border-gray-200 bg-white py-3 pl-4 pr-10 text-sm outline-none shadow-sm focus:border-[#BFA054] sm:w-56"
          />
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
            size={14}
          />
        </div>

        <button
          onClick={onOpenAdd}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#3b2a14] shadow-sm transition-all hover:bg-gray-50"
        >
          <DoorOpen size={16} /> + เพิ่มเลขห้อง
        </button>
      </div>
    </div>

    <div className="overflow-x-auto rounded-[2rem] border border-gray-100 bg-white shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-50 bg-[#fcfcf9]/80 text-xs font-bold uppercase text-gray-400">
            <th className="px-8 py-5">หมายเลขห้อง</th>
            <th className="px-8 py-5">ประเภทห้อง</th>
            <th className="px-8 py-5">สถานะ</th>
            <th className="px-8 py-5 text-center">ใช้งาน</th>
            <th className="px-8 py-5 text-center">จัดการ</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {loading ? (
            <tr>
              <td colSpan={5} className="px-8 py-10 text-center text-gray-400">
                กำลังโหลด...
              </td>
            </tr>
          ) : rooms.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-8 py-10 text-center text-gray-400">
                ไม่พบห้องพัก
              </td>
            </tr>
          ) : (
            rooms.map((room) => (
              <tr
                key={room.id}
                className="border-b border-gray-50 transition-colors hover:bg-[#FAF9F6]/50"
              >
                <td className="px-8 py-5 font-bold text-[#3b2a14]">{room.room_number}</td>
                <td className="px-8 py-5">
                  <span className="rounded-md border border-gray-100 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-600">
                    {getRoomTypeName(room.room_type_id)}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${roomStatusDot[room.status]}`} />
                    <span className="font-bold">{roomStatusLabel[room.status]}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-center">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      room.is_active ? "bg-green-50 text-green-600" : "bg-red-50 text-red-400"
                    }`}
                  >
                    {room.is_active ? "เปิด" : "ปิด"}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => onOpenEdit(room)}
                      className="rounded-lg p-2.5 text-gray-400 hover:bg-gray-50 hover:text-[#BFA054]"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => void onDelete(room.id)}
                      className="rounded-lg p-2.5 text-gray-400 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </>
);
