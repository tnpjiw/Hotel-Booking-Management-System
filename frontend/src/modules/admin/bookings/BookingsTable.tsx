import { Bell, Check, Edit3, LogIn, LogOut, Plus, Search, X } from "lucide-react";
import type { Booking } from "../../../shared/types/bookingTypes";
import { formatCurrency, formatDate, PAYMENT_LABEL, PAYMENT_STYLE, STATUS_LABEL, STATUS_STYLE, type PageItem } from "./bookingsPage.utils";

type BookingsTableProps = {
  bookings: Booking[];
  loading: boolean;
  search: string;
  currentPage: number;
  pages: PageItem[];
  filteredCount: number;
  actionLoading: boolean;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onOpenCreate: () => void;
  onOpenDetails: (bookingId: number) => void | Promise<void>;
  onConfirmPayment: (bookingId: number) => void | Promise<void>;
  onCheckIn: (bookingId: number) => void | Promise<void>;
  onCheckOut: (bookingId: number) => void | Promise<void>;
  onCancel: (bookingId: number) => void | Promise<void>;
};

export const BookingsTable = ({ bookings, loading, search, currentPage, pages, filteredCount, actionLoading, onSearchChange, onPageChange, onOpenCreate, onOpenDetails, onConfirmPayment, onCheckIn, onCheckOut, onCancel }: BookingsTableProps) => (
  <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
    <div className="flex flex-col gap-3 border-b border-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-center gap-3">
        <h3 className="text-base font-bold">รายการจองทั้งหมด</h3>
        <button onClick={onOpenCreate} className="inline-flex items-center gap-2 rounded-lg bg-[#3b2a14] px-4 py-2.5 text-sm font-semibold text-white">
          <Plus size={16} /> <span>เพิ่มรายการจอง</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหารหัสจอง / ชื่อ / อีเมล / เบอร์โทร"
            className="w-full rounded-md border border-gray-200 bg-[#fcfcf9] py-2.5 pl-3 pr-10 text-sm outline-none focus:border-[#BFA054] sm:w-72"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
        </div>
        <div className="relative cursor-pointer rounded-lg border border-gray-100 bg-white p-2 shadow-sm">
          <Bell size={20} className="text-gray-400" />
          {bookings.some((booking) => booking.payment_status === "pending") && <div className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-red-500" />}
        </div>
      </div>
    </div>

    <div className="overflow-x-auto">
      {loading ? (
        <div className="py-16 text-center text-sm text-gray-400">กำลังโหลด...</div>
      ) : bookings.length === 0 ? (
        <div className="py-16 text-center text-sm text-gray-400">ไม่พบรายการจอง</div>
      ) : (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-50 bg-[#fcfcf9]/50 text-xs font-bold uppercase text-gray-400">
              <th className="p-4">รหัสจอง</th>
              <th className="p-4">ชื่อลูกค้า</th>
              <th className="p-4">เช็คอิน</th>
              <th className="p-4">เช็คเอาท์</th>
              <th className="p-4">ยอดรวม</th>
              <th className="p-4">สถานะ</th>
              <th className="p-4">การชำระเงิน</th>
              <th className="p-4 text-center">จัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {bookings.map((item) => (
              <tr key={item.id} className="border-b border-gray-50 transition-colors hover:bg-[#FAF9F6]">
                <td className="p-4 font-mono text-gray-400">{item.booking_code}</td>
                <td className="p-4">
                  <p className="font-bold text-[#3b2a14]">{item.guest_name}</p>
                  <p className="text-xs text-gray-500">{item.guest_email}</p>
                </td>
                <td className="p-4 text-gray-500">{formatDate(item.check_in)}</td>
                <td className="p-4 text-gray-500">{formatDate(item.check_out)}</td>
                <td className="p-4 font-serif text-sm font-bold">{formatCurrency(item.total_price)}</td>
                <td className="p-4">
                  <span className={`rounded border px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[item.status] ?? "bg-gray-100 text-gray-400"}`}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`rounded border px-2.5 py-1 text-xs font-bold ${PAYMENT_STYLE[item.payment_status] ?? "bg-gray-100 text-gray-400"}`}>
                    {PAYMENT_LABEL[item.payment_status] ?? item.payment_status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => void onOpenDetails(item.id)} title="ดูรายละเอียด" className="rounded border border-amber-200 p-2 text-amber-600 hover:bg-amber-50"><Edit3 size={12} /></button>
                    {item.payment_status === "pending" && item.status === "booked" && (
                      <button onClick={() => void onConfirmPayment(item.id)} disabled={actionLoading} title="ยืนยันการชำระเงิน" className="rounded border border-green-200 p-2 text-green-500 hover:bg-green-50"><Check size={12} /></button>
                    )}
                    {item.status === "booked" && item.payment_status === "paid" && (
                      <button onClick={() => void onCheckIn(item.id)} disabled={actionLoading} title="เช็คอิน" className="rounded border border-blue-200 p-2 text-blue-500 hover:bg-blue-50"><LogIn size={12} /></button>
                    )}
                    {item.status === "checked_in" && (
                      <button onClick={() => void onCheckOut(item.id)} disabled={actionLoading} title="เช็คเอาท์" className="rounded border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"><LogOut size={12} /></button>
                    )}
                    {(item.status === "booked" || item.status === "checked_in") && (
                      <button onClick={() => void onCancel(item.id)} disabled={actionLoading} title="ยกเลิกการจอง" className="rounded border border-red-200 p-2 text-red-400 hover:bg-red-50"><X size={12} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>

    <div className="flex items-center justify-between border-t border-gray-50 bg-[#fcfcf9]/30 p-4">
      <div className="flex gap-1">
        {pages.map((page, index) => (
          <button key={`${page}-${index}`} onClick={() => typeof page === "number" && onPageChange(page)} className={`flex h-8 w-8 items-center justify-center rounded text-xs font-bold ${page === currentPage ? "bg-[#3b2a14] text-white" : "border border-gray-200 text-gray-400"}`}>
            {page}
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-500">แสดง {bookings.length} จาก {filteredCount} รายการ</p>
    </div>
  </div>
);
