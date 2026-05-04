import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";
import * as roomTypeApi from "../../shared/services/roomTypeApi";
import type { RoomType } from "../../shared/types/roomCategoryTypes";
import { resolveImageUrl } from "../../shared/utils/imageUrl";

type DisplayRoom = RoomType & {
  img: string;
  tag: string;
};

const fallbackImages = ["/logo.png", "/logo.png", "/logo.png"];

const Rooms = () => {
  const navigate = useNavigate();
  const [roomTypes, setRoomTypes] = useState<DisplayRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    roomTypeApi
      .getRoomTypes()
      .then((data) =>
        setRoomTypes(
          data
            .filter((roomType) => roomType.is_active)
            .slice(0, 3)
            .map((roomType, index) => ({
              ...roomType,
              img: resolveImageUrl(roomType.images[0]?.image_url) || fallbackImages[index] || "/logo.png",
              tag: index === 0 ? "ยอดนิยม" : index === 2 ? "แนะนำ" : "",
            })),
        ),
      )
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto w-full bg-[#f4f0e4] px-6 py-20">
      <div className="mb-10 text-center md:text-left">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#BFA054]">Accommodation</p>
        <h2 className="font-serif text-3xl leading-tight text-[#261A0D]">ห้องพักพร้อมจอง</h2>
        <div className="mx-auto mt-6 h-0.5 w-16 bg-[#BFA054] md:mx-0" />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array(3)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md">
                  <div className="h-64 bg-gray-200" />
                  <div className="space-y-3 p-6">
                    <div className="h-4 w-2/3 rounded bg-gray-200" />
                    <div className="h-3 w-full rounded bg-gray-100" />
                    <div className="mt-4 h-8 w-1/2 rounded bg-gray-100" />
                  </div>
                </div>
              ))
          : roomTypes.map((room) => (
              <div key={room.id} className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-shadow hover:shadow-xl">
                <div className="relative h-72 overflow-hidden">
                  {room.tag && (
                    <span className="absolute right-4 top-4 z-10 rounded-full bg-[#BFA054] px-3 py-1 text-[10px] text-white">
                      {room.tag}
                    </span>
                  )}
                  <img
                    src={room.img}
                    alt={room.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(event) => {
                      (event.target as HTMLImageElement).src = "/logo.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />
                </div>
                <div className="p-6">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <h3 className="text-2xl font-serif leading-tight">{room.name}</h3>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                      {room.images.length} รูป
                    </span>
                  </div>
                  {room.images.length > 1 && (
                    <div className="mb-4 flex gap-2">
                      {room.images.slice(0, 3).map((image, index) => (
                        <button
                          key={`${room.id}-${index}`}
                          type="button"
                          onClick={() => navigate("/rooms", { state: { roomTypeId: room.id } })}
                          className="h-12 w-12 overflow-hidden rounded-xl border border-[#eadfc4] bg-white"
                        >
                          <img
                            src={resolveImageUrl(image.image_url)}
                            alt={`${room.name}-${index + 1}`}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = "/logo.png";
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-gray-500">{room.description}</p>
                  <div className="mb-6 flex gap-2">
                    <span className="rounded bg-gray-100 px-3 py-1.5 text-xs">ห้องพักพร้อมให้บริการ</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xl font-bold">
                      ฿{Number(room.price).toLocaleString()}
                      <span className="text-xs font-normal text-gray-400"> /คืน</span>
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate("/rooms", { state: { roomTypeId: room.id } })}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#d9c59a] px-4 py-2.5 text-sm text-[#3b2a14] transition-all hover:bg-[#f7efde]"
                      >
                        <Eye size={15} /> ดูเพิ่ม
                      </button>
                      <button
                        onClick={() => navigate("/booking", { state: { roomTypeId: room.id } })}
                        className="cursor-pointer rounded-lg bg-[#D4B36E] px-5 py-2.5 text-sm text-white transition-all hover:-translate-y-1 hover:bg-[#A18441] hover:shadow-xl"
                      >
                        จองเลย
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </section>
  );
};

export default Rooms;

