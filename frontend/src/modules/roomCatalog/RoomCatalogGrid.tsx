import { Eye } from "lucide-react";
import type { RoomWithDisplay } from "./useRoomCatalogPage";
import { resolveImageUrl } from "../../shared/utils/imageUrl";

type RoomCatalogGridProps = {
  rooms: RoomWithDisplay[];
  onOpenRoomDetail: (room: RoomWithDisplay, imageIndex?: number) => void;
  onBookRoom: (roomTypeId: number) => void;
};

export const RoomCatalogGrid = ({
  rooms,
  onOpenRoomDetail,
  onBookRoom,
}: RoomCatalogGridProps) => (
  <div className="mx-auto max-w-7xl px-6 pb-20">
    <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <div
          key={room.id}
          className="rounded-[1.75rem] border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl sm:p-5"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="absolute inset-0 z-10 bg-black/20 transition-all duration-500 hover:bg-black/0" />
            <img
              src={room.img}
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
              alt={room.name}
              onError={(event) => {
                (event.target as HTMLImageElement).src = "/logo.png";
              }}
            />
            <div className="absolute bottom-4 left-4 z-20 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#261A0D] shadow-sm">
              {room.images.length} รูป
            </div>
          </div>

          <div className="mt-6 text-center">
            <h3 className="text-2xl font-serif text-[#261A0D]">{room.name}</h3>
            <p className="mt-2 font-bold text-[#BFA054]">
              ฿{room.price.toLocaleString()} <span className="text-xs font-normal text-gray-400">/ คืน</span>
            </p>
            {room.images.length > 1 && (
              <div className="mt-4 flex justify-center gap-2">
                {room.images.slice(0, 4).map((image, index) => (
                  <button
                    key={`${room.id}-${index}`}
                    type="button"
                    onClick={() => onOpenRoomDetail(room, index)}
                    className="h-14 w-14 overflow-hidden rounded-xl border border-[#eadfc4] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#BFA054]"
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
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500 line-clamp-3">
              {room.description}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={() => onOpenRoomDetail(room)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d8c59b] px-5 py-2.5 text-sm font-semibold text-[#3b2a14] transition-all hover:bg-[#f6efdf]"
              >
                <Eye size={16} /> ดูรายละเอียด
              </button>
              <button
                onClick={() => onBookRoom(room.id)}
                className="rounded-xl bg-[#D4A03D] px-5 py-2.5 text-sm font-bold tracking-widest text-[#261A0D] shadow-lg shadow-black/10 transition-all hover:bg-[#f0e1c8]"
              >
                จองห้องนี้
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

