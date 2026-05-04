import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { RoomWithDisplay } from "./useRoomCatalogPage";

type RoomDetailModalProps = {
  room: RoomWithDisplay | null;
  selectedImages: string[];
  displayedImageIndex: number;
  onClose: () => void;
  onShowPreviousImage: () => void;
  onShowNextImage: () => void;
  onSelectImage: (index: number) => void;
  onBookRoom: (roomTypeId: number) => void;
};

export const RoomDetailModal = ({
  room,
  selectedImages,
  displayedImageIndex,
  onClose,
  onShowPreviousImage,
  onShowNextImage,
  onSelectImage,
  onBookRoom,
}: RoomDetailModalProps) => {
  if (!room) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 px-4 py-6 backdrop-blur-sm">
      <div className="mx-auto flex min-h-full max-w-6xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-[2rem] bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-8 sm:py-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#BFA054]">Room Detail</p>
              <h2 className="mt-1 text-2xl font-serif text-[#261A0D] sm:text-3xl">{room.name}</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-400 transition-all hover:bg-gray-100 hover:text-[#261A0D]"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr,0.8fr]">
            <div className="border-b border-gray-100 p-4 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="relative overflow-hidden rounded-[1.5rem] bg-[#f5efe2]">
                <img
                  src={selectedImages[displayedImageIndex]}
                  alt={room.name}
                  className="aspect-[4/3] h-full w-full object-cover"
                  onError={(event) => {
                    (event.target as HTMLImageElement).src = "/logo.png";
                  }}
                />
                {selectedImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={onShowPreviousImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#261A0D] shadow-lg transition-all hover:bg-white"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={onShowNextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#261A0D] shadow-lg transition-all hover:bg-white"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {selectedImages.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {selectedImages.map((imageUrl, index) => (
                    <button
                      key={`${imageUrl}-${index}`}
                      type="button"
                      onClick={() => onSelectImage(index)}
                      className={`overflow-hidden rounded-xl border transition-all ${
                        displayedImageIndex === index ? "border-[#BFA054] ring-2 ring-[#BFA054]/20" : "border-gray-200"
                      }`}
                    >
                      <img
                        src={imageUrl}
                        alt={`${room.name}-${index + 1}`}
                        className="aspect-[4/3] h-full w-full object-cover"
                        onError={(event) => {
                          (event.target as HTMLImageElement).src = "/logo.png";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-4">
                <span className="rounded-full bg-[#f5efe2] px-4 py-1.5 text-xs font-semibold text-[#8f6f2c]">
                  {room.images.length} รูปในห้องนี้
                </span>
                <p className="text-xl font-bold text-[#BFA054] sm:text-2xl">
                  ฿{room.price.toLocaleString()} <span className="text-sm font-normal text-gray-400">/ คืน</span>
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[#faf7f0] p-5 text-sm leading-relaxed text-gray-600">
                {room.description}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 text-center text-sm">
                <div className="rounded-2xl border border-gray-100 bg-white p-4">
                  <p className="text-gray-400">ประเภท</p>
                  <p className="mt-1 font-semibold text-[#261A0D]">{room.category}</p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-4">
                  <p className="text-gray-400">สถานะ</p>
                  <p className="mt-1 font-semibold text-[#261A0D]">พร้อมจอง</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => onBookRoom(room.id)}
                  className="flex-1 rounded-xl bg-[#D4A03D] px-5 py-3 text-sm font-bold tracking-widest text-[#261A0D] transition-all hover:bg-[#f0e1c8]"
                >
                  จองห้องนี้
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
