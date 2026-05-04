import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LogOut, Menu, User, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { useAuthContext } from "../hooks/useAuthContext";

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { user, isLoggedIn, isAdmin } = useAuthContext();
  const { handleLogout } = useAuth();

  const navLinks = [
    { name: "หน้าแรก", path: "/" },
    { name: "ห้องพัก", path: "/rooms" },
    { name: "จองห้องพัก", path: "/booking" },
    { name: "ติดตามการจอง", path: "/booking-tracking" },
    { name: "Blue Surf Cafe", path: "/cafe" },
  ];

  const userLabel = user?.full_name?.trim() || "บัญชีผู้ใช้";

  return (
    <nav className="sticky top-0 z-50 h-20 w-full bg-[#261A0D] shadow-lg">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-6">
        <Link to="/" className="group flex items-center gap-2 md:gap-3">
          <img src="/logo.png" alt="Logo" className="h-10 w-auto transition-transform group-hover:scale-105 md:h-12" />
          <div className="flex flex-col font-serif leading-none text-[#D4A03D]">
            <span className="text-base font-bold uppercase tracking-tight md:text-lg">Sichon</span>
            <span className="-mt-1 text-base font-bold uppercase tracking-tight text-white/90 md:text-lg">Cabana</span>
          </div>
        </Link>

        <ul className="hidden items-center gap-8 text-white/90 lg:flex">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <li key={link.path} className={`relative text-xs tracking-[0.2em] transition-all duration-300 hover:text-[#e8b84b] ${isActive ? "text-[#e8b84b]" : ""}`}>
                <Link to={link.path}>{link.name}</Link>
                {isActive && <span className="absolute -bottom-1 left-0 h-px w-full bg-[#e8b84b]" />}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown((prev) => !prev)}
                  className="flex items-center gap-2 text-white/80 transition-colors hover:text-[#D4A03D]"
                >
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      className="rounded border border-[#D4A03D] px-3 py-1 text-xs text-[#D4A03D] transition-all hover:bg-[#D4A03D] hover:text-white"
                    >
                      แผงแอดมิน
                    </Link>
                  )}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#BFA054]">
                    <User size={14} className="text-[#261A0D]" />
                  </div>
                  <span className="max-w-32 truncate text-xs font-bold" title={userLabel}>
                    {userLabel}
                  </span>
                  <ChevronDown size={12} className={`transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2.5 text-xs font-medium text-[#261A0D] hover:bg-gray-50"
                      >
                        จัดการระบบ
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={() => {
                        void handleLogout();
                        setShowDropdown(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-xs text-red-400 hover:bg-red-50"
                    >
                      <LogOut size={12} /> ออกจากระบบ
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-[12px] font-bold tracking-widest text-white/80 transition-colors hover:text-[#D4A03D]">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" className="rounded bg-[#D4A03D] px-4 py-2 text-[12px] font-bold tracking-widest text-[#261A0D] transition-all hover:bg-[#f0e1c8]">
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>

          <button className="p-2 text-[#D4A03D] lg:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      <div className={`fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#261A0D] transition-all duration-500 lg:hidden ${isOpen ? "translate-x-0 opacity-100" : "invisible translate-x-full opacity-0"}`}>
        <ul className="flex w-full flex-col items-center gap-6 px-10 text-center text-white/90">
          {navLinks.map((link) => (
            <li
              key={link.path}
              className={`text-lg tracking-[0.2em] font-serif ${location.pathname === link.path ? "text-[#e8b84b]" : ""}`}
              onClick={() => setIsOpen(false)}
            >
              <Link to={link.path}>{link.name}</Link>
            </li>
          ))}
          <div className="mt-8 flex w-full flex-col gap-4 border-t border-white/10 pt-8">
            {isLoggedIn ? (
              <>
                <div className="rounded border border-white/10 bg-white/5 px-4 py-3 text-center">
                  <p className="text-xs tracking-[0.2em] text-white/50">เข้าสู่ระบบในชื่อ</p>
                  <p className="mt-2 text-sm font-bold text-[#D4A03D]">{userLabel}</p>
                </div>
                <button
                  onClick={() => {
                    void handleLogout();
                    setIsOpen(false);
                  }}
                  className="w-full rounded bg-red-500/20 py-3 text-sm font-bold tracking-widest text-red-400"
                >
                  ออกจากระบบ
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="w-full rounded border border-[#D4A03D] py-3 text-sm font-bold tracking-widest text-[#D4A03D]">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="w-full rounded bg-[#D4A03D] py-3 text-sm font-bold tracking-widest text-[#261A0D]">
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
