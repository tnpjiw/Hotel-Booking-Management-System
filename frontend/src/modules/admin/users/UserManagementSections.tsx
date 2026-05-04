import { Edit3, Mail, Phone, RotateCcw, Search, Shield, Trash2, Users } from "lucide-react";
import type { AppUser } from "../../../shared/types/userTypes";
import type { UserFilter } from "./userManagement.constants";

type AdminUsersSectionProps = {
  admins: AppUser[];
  loading: boolean;
  filter: UserFilter;
  onFilterChange: (value: UserFilter) => void;
  onEdit: (user: AppUser) => void;
  onDeactivate: (user: AppUser) => void | Promise<void>;
  onReactivate: (user: AppUser) => void | Promise<void>;
};

type CustomerUsersTableProps = {
  customers: AppUser[];
  loading: boolean;
  filter: UserFilter;
  search: string;
  onFilterChange: (value: UserFilter) => void;
  onSearchChange: (value: string) => void;
  onEdit: (user: AppUser) => void;
  onDeactivate: (user: AppUser) => void | Promise<void>;
  onReactivate: (user: AppUser) => void | Promise<void>;
};

const UserFilterTabs = ({ value, onChange }: { value: UserFilter; onChange: (value: UserFilter) => void }) => (
  <div className="flex rounded-xl border border-gray-100 bg-white p-1 shadow-sm">
    <button
      type="button"
      onClick={() => onChange("active")}
      className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all ${value === "active" ? "bg-[#3b2a14] text-white" : "text-gray-400 hover:text-[#3b2a14]"}`}
    >
      ใช้งานอยู่
    </button>
    <button
      type="button"
      onClick={() => onChange("inactive")}
      className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all ${value === "inactive" ? "bg-[#3b2a14] text-white" : "text-gray-400 hover:text-[#3b2a14]"}`}
    >
      ปิดการใช้งาน
    </button>
  </div>
);

const UserStatusBadge = ({ isActive }: { isActive: boolean }) => (
  <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${isActive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-400"}`}>
    {isActive ? "ใช้งานอยู่" : "ปิดการใช้งาน"}
  </span>
);

export const AdminUsersSection = ({ admins, loading, filter, onFilterChange, onEdit, onDeactivate, onReactivate }: AdminUsersSectionProps) => (
  <div className="mb-12">
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-[#3b2a14] p-2 text-white"><Shield size={18} /></div>
        <h2 className="text-lg font-bold">ผู้ดูแลระบบ</h2>
      </div>
      <UserFilterTabs value={filter} onChange={onFilterChange} />
    </div>

    {loading ? (
      <div className="text-sm text-gray-400">กำลังโหลด...</div>
    ) : admins.length === 0 ? (
      <div className="text-sm text-gray-400">{filter === "active" ? "ยังไม่มีผู้ดูแลระบบที่ใช้งานอยู่" : "ยังไม่มีผู้ดูแลระบบที่ปิดการใช้งาน"}</div>
    ) : (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {admins.map((admin) => (
          <div key={admin.id} className="rounded-[2rem] border border-gray-100 bg-white p-6 shadow-sm transition-all hover:border-[#3b2a14]">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3b2a14] text-xl font-serif italic text-white">{admin.full_name.charAt(0)}</div>
                <div>
                  <h3 className="text-sm font-bold">{admin.full_name}</h3>
                  <p className="text-[10px] text-gray-400">{admin.email}</p>
                </div>
              </div>
              <UserStatusBadge isActive={admin.is_active} />
            </div>

            <div className="mb-4 flex flex-col gap-1 text-[11px] text-gray-500">
              <span className="flex items-center gap-2"><Mail size={12} /> {admin.email}</span>
              <span className="flex items-center gap-2"><Phone size={12} /> {admin.phone || "-"}</span>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => onEdit(admin)} className="rounded-xl border border-gray-100 p-2 text-gray-400 shadow-sm transition-all hover:text-[#BFA054]" title="แก้ไขข้อมูล"><Edit3 size={14} /></button>
              {admin.is_active ? (
                <button onClick={() => void onDeactivate(admin)} className="rounded-xl border border-gray-100 p-2 text-gray-400 shadow-sm transition-all hover:bg-red-50 hover:text-red-500" title="ปิดการใช้งานบัญชี"><Trash2 size={14} /></button>
              ) : (
                <button onClick={() => void onReactivate(admin)} className="rounded-xl border border-gray-100 p-2 text-gray-400 shadow-sm transition-all hover:bg-green-50 hover:text-green-600" title="เปิดใช้งานบัญชีกลับ"><RotateCcw size={14} /></button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const CustomerUsersTable = ({ customers, loading, filter, search, onFilterChange, onSearchChange, onEdit, onDeactivate, onReactivate }: CustomerUsersTableProps) => (
  <div>
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-[#BFA054] p-2 text-white"><Users size={18} /></div>
        <h2 className="text-xl font-bold">ฐานข้อมูลลูกค้า</h2>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <UserFilterTabs value={filter} onChange={onFilterChange} />
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหาชื่อ / อีเมล / เบอร์โทร"
            className="w-full min-w-[16rem] rounded-xl border border-gray-100 bg-white py-3 pl-4 pr-10 text-sm outline-none shadow-sm focus:border-[#BFA054] sm:w-72"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
        </div>
      </div>
    </div>

    <div className="overflow-x-auto rounded-[2rem] border border-gray-100 bg-white shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-50 bg-[#fcfcf9]/50 text-xs font-bold uppercase text-gray-400">
            <th className="px-8 py-5">ชื่อลูกค้า</th>
            <th className="px-8 py-5">ข้อมูลติดต่อ</th>
            <th className="px-8 py-5 text-center">สถานะ</th>
            <th className="px-8 py-5 text-center">จัดการ</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {loading ? (
            <tr><td colSpan={4} className="px-8 py-10 text-center text-gray-400">กำลังโหลด...</td></tr>
          ) : customers.length === 0 ? (
            <tr><td colSpan={4} className="px-8 py-10 text-center text-gray-400">{filter === "active" ? "ยังไม่พบลูกค้าที่ใช้งานอยู่" : "ยังไม่พบลูกค้าที่ปิดการใช้งาน"}</td></tr>
          ) : (
            customers.map((user) => (
              <tr key={user.id} className="border-b border-gray-50 transition-colors hover:bg-[#FAF9F6]/50">
                <td className="px-8 py-5 font-bold">{user.full_name}</td>
                <td className="px-8 py-5">
                  <div className="flex flex-col gap-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Mail size={10} /> {user.email}</span>
                    {user.phone && <span className="flex items-center gap-1"><Phone size={10} /> {user.phone}</span>}
                  </div>
                </td>
                <td className="px-8 py-5 text-center"><UserStatusBadge isActive={user.is_active} /></td>
                <td className="px-8 py-5">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => onEdit(user)} className="rounded-xl border border-gray-50 p-2.5 text-gray-400 shadow-sm hover:text-[#BFA054]" title="แก้ไขข้อมูล"><Edit3 size={14} /></button>
                    {user.is_active ? (
                      <button onClick={() => void onDeactivate(user)} className="rounded-xl border border-gray-50 p-2.5 text-gray-400 shadow-sm hover:bg-red-50 hover:text-red-500" title="ปิดการใช้งานบัญชี"><Trash2 size={14} /></button>
                    ) : (
                      <button onClick={() => void onReactivate(user)} className="rounded-xl border border-gray-50 p-2.5 text-gray-400 shadow-sm hover:bg-green-50 hover:text-green-600" title="เปิดใช้งานบัญชีกลับ"><RotateCcw size={14} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
