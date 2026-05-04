import React, { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../../../modules/admin/dashboard/StatCard";
import { getAllBookings } from "../../../shared/services/bookingsApi";
import { getRooms } from "../../../shared/services/roomsApi";
import { getUsers } from "../../../shared/services/usersApi";
import type { ChartData, StatData } from "../../../shared/types/dashboardTypes";
import type { Booking } from "../../../shared/types/bookingTypes";

type RecentBooking = {
  id: string;
  name: string;
  status: string;
  color: string;
};

const statusLabel: Record<Booking["status"], string> = {
  booked: "ยืนยันการจอง",
  checked_in: "เช็คอินแล้ว",
  completed: "เสร็จสิ้น",
  cancelled: "ยกเลิก",
};

const statusColor: Record<Booking["status"], string> = {
  booked: "text-green-600 bg-green-50",
  checked_in: "text-blue-600 bg-blue-50",
  completed: "text-gray-600 bg-gray-100",
  cancelled: "text-red-600 bg-red-50",
};

const AdminDashboardScreen: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [roomCount, setRoomCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);

  useEffect(() => {
    Promise.all([getAllBookings(), getRooms(), getUsers()])
      .then(([bookingData, roomData, userData]) => {
        setBookings(bookingData);
        setRoomCount(roomData.filter((room) => room.is_active).length);
        setCustomerCount(userData.filter((user) => user.role === "customer" && user.is_active).length);
      })
      .catch(console.error);
  }, []);

  const revenue = bookings
    .filter((booking) => booking.payment_status === "paid")
    .reduce((sum, booking) => sum + Number(booking.total_price), 0);

  const activeStays = bookings.filter((booking) => booking.status === "checked_in").length;
  const pendingPayments = bookings.filter((booking) => booking.payment_status === "pending").length;

  const stats: StatData[] = [
    { label: "การจองทั้งหมด", value: bookings.length, detail: `${customerCount} ลูกค้า`, border: "border-l-[#BFA054]" },
    { label: "รายได้ชำระแล้ว", value: `฿${revenue.toLocaleString()}`, detail: `${pendingPayments} รายการรอชำระ`, border: "border-l-green-500" },
    { label: "ผู้เข้าพักปัจจุบัน", value: activeStays, detail: `${roomCount} ห้องในระบบ`, border: "border-l-blue-500" },
    { label: "รอตรวจสอบ", value: pendingPayments, detail: "การชำระเงินค้างอยู่", border: "border-l-red-500" },
  ];

  const recentBookings: RecentBooking[] = bookings.slice(0, 5).map((booking) => ({
    id: booking.booking_code,
    name: booking.guest_name,
    status: statusLabel[booking.status],
    color: statusColor[booking.status],
  }));

  const chartData: ChartData[] = useMemo(() => {
    const monthMap = new Map<string, number>();
    bookings.forEach((booking) => {
      const date = new Date(booking.created_at || booking.check_in);
      const label = date.toLocaleDateString("th-TH", { month: "short" });
      monthMap.set(label, (monthMap.get(label) || 0) + Number(booking.total_price));
    });

    const values = Array.from(monthMap.entries());
    const max = Math.max(...values.map(([, value]) => value), 1);

    return values.slice(-7).map(([day, val]) => ({ day, val, h: Math.round((val / max) * 100) }));
  }, [bookings]);

  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden font-sans">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#3b2a14]">ภาพรวมระบบ</h1>
          <p className="mt-1 text-sm text-gray-500">Sichon Cabana Management</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/bookings" className="inline-flex items-center gap-2 rounded-xl bg-[#BFA054] px-5 py-3 text-base font-semibold text-white shadow-lg shadow-[#BFA054]/20 transition-all hover:bg-[#a68a44]">
            <Plus size={18} /> <span>เพิ่มการจอง</span>
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => <StatCard key={index} {...stat} />)}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-[1.5fr,1fr]">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-50 p-5 sm:p-6">
            <h3 className="text-base font-bold text-[#3b2a14]">การจองล่าสุด</h3>
            <Link to="/admin/bookings" className="text-sm font-bold text-[#BFA054]">ดูทั้งหมด</Link>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="min-w-full text-left">
              <thead className="sticky top-0 z-10 bg-white text-xs font-bold uppercase text-gray-400">
                <tr>
                  <th className="px-5 py-4 sm:px-6">รหัส</th>
                  <th className="px-5 py-4 sm:px-6">ลูกค้า</th>
                  <th className="px-5 py-4 sm:px-6">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm">
                {recentBookings.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-gray-50">
                    <td className="px-5 py-4 font-mono text-sm text-gray-500 sm:px-6">{row.id}</td>
                    <td className="px-5 py-4 font-semibold text-[#3b2a14] sm:px-6">{row.name}</td>
                    <td className="px-5 py-4 sm:px-6">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${row.color}`}>{row.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex min-h-88 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-5 text-base font-bold text-[#3b2a14]">ยอดจองช่วงล่าสุด</h3>
          <div className="flex h-full flex-1 items-end justify-between gap-2 sm:gap-3">
            {chartData.map((item, index) => (
              <div key={`${item.day}-${index}`} className="group relative flex h-full flex-1 flex-col items-end justify-end">
                <div className={`w-full rounded-t-lg transition-all duration-500 ${index === chartData.length - 1 ? "bg-[#BFA054]" : "bg-[#f3ead8]"}`} style={{ height: `${item.h}%` }}></div>
                <span className="mt-3 w-full text-center text-xs font-bold text-gray-500">{item.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardScreen;

