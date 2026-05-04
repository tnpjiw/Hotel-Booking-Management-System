import {
  BedDouble,
  DoorOpen,
  FileCheck,
  Home,
  LayoutDashboard,
  LineChart,
  ListOrdered,
  LogOut,
  Users,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { useAuthContext } from "../hooks/useAuthContext";

interface MenuItem {
  icon: React.ReactElement;
  label: string;
  path: string;
}

const Sidebar = () => {
  const { user } = useAuthContext();
  const { handleLogout } = useAuth();

  const menuItems: MenuItem[] = [
    { icon: <LayoutDashboard size={20} />, label: "ภาพรวม", path: "/admin" },
    { icon: <LineChart size={20} />, label: "รายงานรายได้", path: "/admin/reports" },
    { icon: <ListOrdered size={20} />, label: "รายการจอง", path: "/admin/bookings" },
    { icon: <FileCheck size={20} />, label: "การชำระเงิน", path: "/admin/payment" },
    { icon: <BedDouble size={20} />, label: "หมายเลขห้อง", path: "/admin/room-number" },
    { icon: <DoorOpen size={20} />, label: "ประเภทห้องพัก", path: "/admin/room-types" },
    { icon: <Users size={20} />, label: "ผู้ใช้งาน", path: "/admin/users" },
  ];

  const userName = user?.full_name || "Admin";
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#3b2a14] px-4 py-4 text-white shadow-xl lg:h-screen lg:w-72 lg:max-w-[18rem] lg:px-5">
      <div className="flex flex-col gap-4 lg:h-full">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link to="/admin" className="group flex items-center gap-3 px-2 py-2 lg:mb-3">
            <img src="/logo.png" alt="Logo" className="h-11 w-auto transition-transform group-hover:scale-105" />
            <div className="flex flex-col font-serif leading-none text-[#D4A03D]">
              <span className="text-xl font-bold uppercase tracking-tight">Sichon</span>
              <span className="-mt-1 text-xl font-bold uppercase tracking-tight text-white/90">Cabana</span>
              <span className="mt-1 text-xs font-light tracking-[0.28em] text-white/40">ADMIN PANEL</span>
            </div>
          </Link>

          <button
            onClick={() => void handleLogout()}
            title="ออกจากระบบ"
            className="rounded-xl border border-white/10 p-2.5 text-white/60 transition-all hover:bg-red-400/10 hover:text-red-400 lg:hidden"
          >
            <LogOut size={20} />
          </button>
        </div>

        <div className="hidden px-2 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/35">Management</p>
        </div>

        <nav className="custom-scrollbar flex-1 overflow-x-auto lg:overflow-y-auto lg:overflow-x-hidden">
          <div className="flex gap-2 pb-1 lg:flex-col lg:gap-1 lg:pb-0">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin"}
                className={({ isActive }) =>
                  `group flex min-w-fit items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200 lg:w-full ${
                    isActive
                      ? "border-white/10 bg-white/10 text-white shadow-sm"
                      : "border-transparent text-white/70 hover:bg-[#faf6ee] hover:text-black"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`${isActive ? "text-[#BFA054]" : "text-white/45 group-hover:text-black"}`}>
                      {item.icon}
                    </span>
                    <span className="whitespace-nowrap text-sm lg:text-[15px]">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}

            <div className="hidden px-2 pt-5 lg:block">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/35">System</p>
            </div>

            <Link
              to="/"
              className="group flex min-w-fit items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-white/70 transition-all duration-200 hover:bg-[#D4A03D]/10 hover:text-[#D4A03D] lg:w-full"
            >
              <span className="text-white/45 transition-colors group-hover:text-[#D4A03D]">
                <Home size={20} />
              </span>
              <span className="whitespace-nowrap text-sm lg:text-[15px]">กลับสู่หน้าเว็บไซต์</span>
            </Link>
          </div>
        </nav>

        <div className="mt-2 hidden border-t border-white/5 pt-5 lg:block">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BFA054]/30 bg-[#BFA054]/20 text-sm font-bold text-[#BFA054] ring-2 ring-[#BFA054]/10">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-white/90">{userName}</p>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/40">{user?.role || "admin"}</p>
            </div>
            <button
              onClick={() => void handleLogout()}
              title="ออกจากระบบ"
              className="rounded-lg p-2.5 text-white/35 transition-all hover:bg-red-400/10 hover:text-red-400"
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
