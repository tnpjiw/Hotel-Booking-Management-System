import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import Heroimage from "../../assets/Hero.jpg";
import "react-datepicker/dist/react-datepicker.css";
import "./datepicker-custom.css";
import { getRoomTypes } from "../../shared/services/roomTypeApi";
import type { RoomType } from "../../shared/types/roomCategoryTypes";

const formatDateInput = (date: Date) => date.toISOString().split("T")[0];
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
const createDefaultCheckIn = () => new Date();
const createDefaultCheckOut = () => new Date(Date.now() + ONE_DAY_IN_MS);

const Hero = () => {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState<Date>(createDefaultCheckIn);
  const [checkOut, setCheckOut] = useState<Date>(createDefaultCheckOut);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);

  useEffect(() => {
    getRoomTypes()
      .then((data) => setRoomTypes(data.filter((roomType) => roomType.is_active)))
      .catch(console.error);
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams({
      checkIn: formatDateInput(checkIn),
      checkOut: formatDateInput(checkOut),
    });

    if (roomTypeId) {
      params.set("roomTypeId", roomTypeId);
    }

    navigate(`/booking?${params.toString()}`);
  };

  return (
    <section
      style={{ backgroundImage: `url(${Heroimage})` }}
      className="relative flex w-full flex-col items-center bg-[#1A1108] bg-cover bg-center bg-no-repeat px-4 py-20 transition-all duration-700"
    >
      <div className="absolute inset-0 z-0 bg-linear-to-b from-black/80 via-black/30 to-[#1A1108]/90"></div>

      <div className="relative z-10 flex h-full w-full animate-in fade-in zoom-in flex-col items-center justify-center duration-1000">
        <div className="mb-10 text-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.4em] text-[#be9b56] md:text-xs">
            Sichon Cabana - นครศรีธรรมราช
          </p>
          <h1 className="text-6xl font-serif leading-none tracking-tighter text-white md:text-7xl">Sichon</h1>
          <h2 className="-mt-3 text-6xl font-serif italic leading-none text-[#be9b56] md:-mt-4 md:text-7xl">Cabana</h2>
          <p className="mt-6 text-sm font-light tracking-wide text-white/80 opacity-90">
            ระบบจองห้องพักออนไลน์
          </p>
        </div>

        <div className="group mx-auto w-full max-w-4xl">
          <form onSubmit={handleSubmit} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/95 p-3 shadow-xl backdrop-blur-sm lg:flex-nowrap md:p-5">
            <div className="flex min-w-35 flex-1 flex-col items-center gap-1">
              <label className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#BFA054]">เช็คอิน</label>
              <div className="w-full">
                <DatePicker
                  selected={checkIn}
                  onChange={(date: Date | null) => date && setCheckIn(date)}
                  dateFormat="dd/MM/yyyy"
                  className="h-9.5 w-full cursor-pointer rounded-lg border border-gray-100 bg-gray-50/50 text-center text-sm font-semibold text-[#261A0D] transition-colors duration-200 focus:border-[#BFA054] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex min-w-35 flex-1 flex-col items-center gap-1">
              <label className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#BFA054]">เช็คเอาท์</label>
              <div className="w-full">
                <DatePicker
                  selected={checkOut}
                  onChange={(date: Date | null) => date && setCheckOut(date)}
                  dateFormat="dd/MM/yyyy"
                  minDate={checkIn}
                  className="h-9.5 w-full cursor-pointer rounded-lg border border-gray-100 bg-gray-50/50 text-center text-sm font-semibold text-[#261A0D] transition-colors duration-200 focus:border-[#BFA054] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex min-w-30 flex-1 flex-col items-center gap-1">
              <label className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#BFA054]">ประเภทห้อง</label>
              <div className="relative w-full">
                <select
                  value={roomTypeId}
                  onChange={(event) => setRoomTypeId(event.target.value)}
                  className="h-9.5 w-full appearance-none cursor-pointer rounded-lg border border-gray-100 bg-gray-50/50 text-center text-sm font-semibold text-[#261A0D] transition-colors duration-200 focus:border-[#BFA054] focus:bg-white focus:outline-none"
                >
                  <option value="">ทุกประเภท</option>
                  {roomTypes.map((roomType) => (
                    <option key={roomType.id} value={roomType.id}>
                      {roomType.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-auto h-9.5 w-full rounded-xl bg-[#261A0D] px-10 text-xs font-bold tracking-widest text-white shadow-md transition-all duration-300 hover:bg-[#BFA054] hover:text-[#261A0D] lg:w-auto"
            >
              จองห้องพัก
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Hero;

