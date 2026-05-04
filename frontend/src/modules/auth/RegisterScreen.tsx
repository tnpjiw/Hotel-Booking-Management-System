import React from "react";
import { CheckCircle2, Lock, Mail, Phone, User } from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../../shared/hooks/useAuth";
import { passwordRequirementsText } from "../../shared/utils/passwordPolicy";

const RegisterScreen: React.FC = () => {
  const { handleRegisterChange, handleRegister, handleCheckboxChange, acceptedTerms } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/login"
          className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400 transition-colors hover:text-[#BFA054]"
        >
          <span className="text-lg">←</span>
          Back to Login
        </Link>
        <div className="relative overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white p-10 shadow-2xl">
          <div className="absolute right-0 top-0 p-8 opacity-5">
            <CheckCircle2 size={120} className="text-[#BFA054]" />
          </div>

          <div className="relative z-10 mb-10">
            <h1 className="mb-2 text-2xl font-serif italic text-[#3b2a14]">ร่วมเป็นสมาชิกกับเรา</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Create your guest account</p>
          </div>

          <form className="relative z-10 space-y-5" onSubmit={handleRegister}>
            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">ชื่อ-นามสกุล</label>
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="text"
                  name="full_name"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none focus:border-[#BFA054]"
                  onChange={handleRegisterChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">อีเมล</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="example@email.com"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none focus:border-[#BFA054]"
                  onChange={handleRegisterChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">เบอร์โทรศัพท์</label>
              <div className="relative">
                <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="text"
                  name="phone"
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none focus:border-[#BFA054]"
                  onChange={handleRegisterChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">รหัสผ่าน</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="password"
                  name="password"
                  placeholder="กรอกรหัสผ่าน"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none focus:border-[#BFA054]"
                  onChange={handleRegisterChange}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-gray-400">{passwordRequirementsText}</p>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">ยืนยันรหัสผ่าน</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="password"
                  name="confirm_password"
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none focus:border-[#BFA054]"
                  onChange={handleRegisterChange}
                />
              </div>
            </div>

            <div className="flex items-start gap-3 py-2">
              <input type="checkbox" className="mt-1 accent-[#BFA054]" id="terms" checked={acceptedTerms} onChange={handleCheckboxChange} />
              <label htmlFor="terms" className="text-[11px] leading-relaxed text-gray-400">
                ฉันยอมรับ <span className="cursor-pointer font-bold text-[#BFA054] underline">ข้อกำหนดและเงื่อนไข</span> และนโยบายความเป็นส่วนตัวของโรงแรม
              </label>
            </div>

            <button className="mt-4 w-full rounded-2xl bg-[#BFA054] py-4 text-sm font-bold text-white shadow-xl shadow-[#BFA054]/20 transition-all hover:bg-[#a88d4a]">
              ยืนยันการสมัครสมาชิก
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-gray-400">
            มีบัญชีผู้ใช้งานอยู่แล้ว?{" "}
            <Link to="/login" className="font-bold text-[#3b2a14] hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterScreen;
