import { Shield, X } from "lucide-react";
import type { AppUser, CreateUserData } from "../../../shared/types/userTypes";
import { passwordRequirementsText } from "../../../shared/utils/passwordPolicy";
import type { EditUserForm } from "./userManagement.constants";

type CreateAdminModalProps = {
  open: boolean;
  form: CreateUserData;
  creating: boolean;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  onChange: <K extends keyof CreateUserData>(field: K, value: CreateUserData[K]) => void;
};

type EditUserModalProps = {
  open: boolean;
  user: AppUser | null;
  form: EditUserForm;
  updating: boolean;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  onChange: <K extends keyof EditUserForm>(field: K, value: EditUserForm[K]) => void;
};

export const CreateAdminModal = ({ open, form, creating, onClose, onSubmit, onChange }: CreateAdminModalProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#3b2a14]/60 p-4 backdrop-blur-sm">
      <div className="flex min-h-full items-start justify-center py-2 sm:items-center">
        <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-[2.5rem] bg-white shadow-2xl sm:max-w-xl">
          <div className="flex shrink-0 items-start justify-between border-t-8 border-[#3b2a14] p-6 sm:p-8 lg:p-10">
            <div>
              <h2 className="font-serif text-2xl font-bold italic">เพิ่มผู้ดูแลระบบ</h2>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-gray-400">Admin Authorization</p>
            </div>
            <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100"><X size={24} /></button>
          </div>

          <div className="overflow-y-auto px-6 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">ชื่อ-นามสกุล</label>
                <input type="text" value={form.full_name} onChange={(event) => onChange("full_name", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">อีเมล</label>
                <input type="email" value={form.email} onChange={(event) => onChange("email", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">เบอร์โทรศัพท์</label>
                <input type="text" value={form.phone} onChange={(event) => onChange("phone", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">รหัสผ่าน</label>
                <input type="password" value={form.password} onChange={(event) => onChange("password", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
                <p className="mt-2 text-xs leading-relaxed text-gray-400">{passwordRequirementsText}</p>
              </div>
            </div>
          </div>

          <div className="mt-auto flex shrink-0 flex-col gap-4 border-t border-gray-100 px-6 py-4 sm:flex-row sm:px-8 lg:px-10">
            <button onClick={onClose} className="flex-1 py-4 text-base font-semibold text-gray-400 hover:text-[#3b2a14]">ยกเลิก</button>
            <button onClick={() => void onSubmit()} disabled={creating} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3b2a14] py-4 text-sm font-semibold uppercase tracking-widest text-white shadow-xl transition-all hover:bg-black disabled:opacity-50">
              <Shield size={16} /> {creating ? "กำลังบันทึก..." : "บันทึกบัญชีแอดมิน"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EditUserModal = ({ open, user, form, updating, onClose, onSubmit, onChange }: EditUserModalProps) => {
  if (!open || !user) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#3b2a14]/60 p-4 backdrop-blur-sm">
      <div className="flex min-h-full items-start justify-center py-2 sm:items-center">
        <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-[2.5rem] bg-white shadow-2xl">
          <div className={`flex shrink-0 items-start justify-between border-t-8 p-6 sm:p-8 lg:p-10 ${user.role === "admin" ? "border-[#3b2a14]" : "border-[#BFA054]"}`}>
            <div>
              <h2 className="font-serif text-2xl font-bold italic">แก้ไขข้อมูล{user.role === "admin" ? "ผู้ดูแลระบบ" : "ลูกค้า"}</h2>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-gray-400">Update Account</p>
            </div>
            <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100"><X size={24} /></button>
          </div>

          <div className="overflow-y-auto px-6 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
            <div className="mb-6 grid grid-cols-1 gap-4 rounded-2xl bg-[#fcfcf9] p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">ประเภทบัญชี</p>
                <p className="mt-1 font-semibold">{user.role === "admin" ? "ผู้ดูแลระบบ" : "ลูกค้า"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">สถานะบัญชี</p>
                <p className="mt-1 font-semibold">{user.is_active ? "ใช้งานอยู่" : "ปิดการใช้งาน"}</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">ชื่อ-นามสกุล</label>
                <input type="text" value={form.full_name} onChange={(event) => onChange("full_name", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">อีเมล</label>
                <input type="email" value={form.email} onChange={(event) => onChange("email", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">เบอร์โทรศัพท์</label>
                <input type="text" value={form.phone} onChange={(event) => onChange("phone", event.target.value)} className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#3b2a14]" />
              </div>
            </div>
          </div>

          <div className="mt-auto flex shrink-0 flex-col gap-4 border-t border-gray-100 px-6 py-4 sm:flex-row sm:px-8 lg:px-10">
            <button onClick={onClose} className="flex-1 py-4 text-base font-semibold text-gray-400 hover:text-[#3b2a14]">ยกเลิก</button>
            <button onClick={() => void onSubmit()} disabled={updating} className="flex-1 rounded-2xl bg-[#3b2a14] py-4 text-sm font-semibold uppercase tracking-widest text-white shadow-xl transition-all hover:bg-black disabled:opacity-50">
              {updating ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};



