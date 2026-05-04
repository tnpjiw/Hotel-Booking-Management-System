import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CreateBookingData } from "../../shared/types/bookingTypes";
import type { RoomType } from "../../shared/types/roomCategoryTypes";

type CustomerBookingSummarySectionProps = {
  form: CreateBookingData;
  nights: number;
  totalRooms: number;
  estimatedTotal: number;
  roomTypeById: Map<number, RoomType>;
  selectedRoomType: RoomType | null;
  galleryImages: string[];
  primaryRoomImage: string;
  isSummaryPlaceholder: boolean;
  selectedImageIndex: number;
  onSelectImage: (index: number) => void;
  onShowPreviousImage: () => void;
  onShowNextImage: () => void;
};

export const CustomerBookingSummarySection = ({
  form,
  nights,
  totalRooms,
  estimatedTotal,
  roomTypeById,
  selectedRoomType,
  galleryImages,
  primaryRoomImage,
  isSummaryPlaceholder,
  selectedImageIndex,
  onSelectImage,
  onShowPreviousImage,
  onShowNextImage,
}: CustomerBookingSummarySectionProps) => {
  const bookingItems = form.booking_items || [];

  return (
    <aside className="overflow-hidden rounded-[2rem] bg-[#261A0D] text-white shadow-sm">
      <div className="p-5 sm:p-6">
        <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-[#BFA054]">Summary</p>
        <h2 className="mb-6 text-2xl font-serif">สรุปการเข้าพัก</h2>

        <div className="grid gap-5 min-[900px]:grid-cols-[380px_minmax(0,1fr)] min-[900px]:items-start">
          <div className="min-w-0">
            <div className="mx-auto w-full max-w-[320px] rounded-[1.5rem] bg-white/5 p-3 sm:max-w-[360px] min-[900px]:mx-0 min-[900px]:max-w-[380px]">
              <div className="relative overflow-hidden rounded-[1.25rem] bg-black/20">
                <img
                  src={primaryRoomImage}
                  alt={selectedRoomType?.name || "placeholder-room"}
                  className={`aspect-[4/3] w-full ${
                    isSummaryPlaceholder ? "bg-[#352517] p-6 object-contain sm:p-8" : "object-cover"
                  }`}
                  onError={(event) => {
                    (event.target as HTMLImageElement).src = "/logo.png";
                  }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#261A0D]/40 via-transparent to-transparent" />
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={onShowPreviousImage}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#261A0D] shadow-md transition-all hover:bg-white"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={onShowNextImage}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#261A0D] shadow-md transition-all hover:bg-white"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </>
                )}
                <div className="absolute bottom-2.5 left-2.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
                  {selectedRoomType
                    ? `${selectedImageIndex + 1}/${selectedRoomType.images.length || 1}`
                    : "เลือกห้องพัก"}
                </div>
              </div>
            </div>

            {galleryImages.length > 1 && (
              <div className="mx-auto mt-4 w-full max-w-[320px] pb-1 sm:max-w-[360px] min-[900px]:mx-0 min-[900px]:max-w-[380px]">
                <div className="flex flex-wrap justify-center gap-2 min-[900px]:justify-start">
                  {galleryImages.map((imageUrl, index) => (
                    <button
                      key={`${imageUrl}-${index}`}
                      type="button"
                      onClick={() => onSelectImage(index)}
                      className={`overflow-hidden rounded-2xl border transition-all ${
                        selectedImageIndex === index
                          ? "border-[#BFA054] ring-2 ring-[#BFA054]/25"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={imageUrl}
                        alt={`room-${index + 1}`}
                        className="h-14 w-16 max-w-none object-cover sm:h-16 sm:w-20 min-[900px]:h-20 min-[900px]:w-26"
                        onError={(event) => {
                          (event.target as HTMLImageElement).src = "/logo.png";
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4 text-sm">
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-white/50">ประเภทห้องที่เลือก</p>
              <div className="mt-2 space-y-2">
                {bookingItems.length > 0 ? (
                  bookingItems.map((item, index) => {
                    const roomType = roomTypeById.get(item.room_type_id);
                    const lineTotal = roomType && nights > 0 ? roomType.price * nights * item.quantity : 0;

                    return (
                      <div key={`${item.room_type_id}-${index}`} className="rounded-xl bg-white/5 px-3 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{roomType?.name || "ยังไม่ได้เลือกประเภทห้อง"}</p>
                            <p className="mt-1 text-xs text-white/60">
                              {item.quantity} ห้อง {roomType ? `• ฿${roomType.price.toLocaleString()}/คืน` : ""}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-[#f1d798]">
                            {lineTotal > 0 ? `฿${lineTotal.toLocaleString()}` : "-"}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm font-semibold">ยังไม่ได้เลือกห้องพัก</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-white/50">จำนวนห้องรวม</p>
                <p className="mt-1 font-semibold">{totalRooms || 0} ห้อง</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-white/50">จำนวนคืน</p>
                <p className="mt-1 font-semibold">{nights || "-"} คืน</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-white/50">สถานะการชำระเงิน</p>
              <p className="mt-1 font-semibold text-[#f1d798]">จองก่อนได้ และแนบสลิปภายหลังในหน้าติดตามการจอง</p>
            </div>

            <div className="rounded-2xl bg-[#BFA054] p-5 text-[#261A0D]">
              <p className="text-xs font-medium">ประมาณการยอดรวม</p>
              <p className="mt-1 font-serif text-3xl font-bold">฿{estimatedTotal.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
