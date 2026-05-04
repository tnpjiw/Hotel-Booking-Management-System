import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import useAuth from "../../shared/hooks/useAuth";

const LoginScreen: React.FC = () => {
  const { handleLoginChange, handleLogin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4">
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-[2.5rem] bg-white shadow-2xl shadow-[#3b2a14]/5 md:flex-row">
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#3b2a14] p-12 md:w-1/2">
          <div className="relative z-10">
            <div className="mb-2 text-3xl font-bold italic text-[#BFA054]">Sichon Resort</div>
            <div className="h-1 w-12 rounded-full bg-[#BFA054]"></div>
          </div>

          <div className="relative z-10">
            <h2 className="mb-6 text-4xl font-serif italic leading-tight text-white">
              ยินดีต้อนรับกลับมา
              <br />
              พร้อมสำหรับการเข้าพักครั้งใหม่
            </h2>
            <p className="text-sm font-light leading-relaxed text-gray-400">
              เข้าสู่ระบบเพื่อจัดการการจองและดูข้อมูลการเข้าพักของคุณ
            </p>
          </div>

          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#BFA054]/10 blur-3xl"></div>
          <div className="absolute right-10 top-10 h-32 w-32 rounded-full bg-[#BFA054]/5 blur-2xl"></div>
        </div>

        <div className="bg-white p-12 md:w-1/2">
          <div className="mb-10">
            <h1 className="mb-2 text-2xl font-bold text-[#3b2a14]">เข้าสู่ระบบ</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Please enter your credentials</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">อีเมล</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="example@hotel.com"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-6 text-sm outline-none transition-all focus:border-[#BFA054]"
                  onChange={handleLoginChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-400">รหัสผ่าน</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="กรอกรหัสผ่าน"
                  className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] py-4 pl-14 pr-12 text-sm outline-none transition-all focus:border-[#BFA054]"
                  onChange={handleLoginChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3b2a14] py-4 text-sm font-bold text-white shadow-xl shadow-[#3b2a14]/20 transition-all hover:bg-black">
              เข้าสู่ระบบ
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-xs text-gray-400">ยังไม่มีบัญชีผู้ใช้งาน?</p>
            <Link to="/register" className="mt-2 inline-block text-sm font-bold text-[#BFA054] transition-colors hover:text-[#3b2a14]">
              สมัครสมาชิกใหม่
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;

