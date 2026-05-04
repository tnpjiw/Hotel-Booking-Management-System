import React from "react";
import { RoomCatalogGrid } from "./RoomCatalogGrid";
import { RoomDetailModal } from "./RoomDetailModal";
import { useRoomCatalogPage, type RoomCatalogFilter } from "./useRoomCatalogPage";

const roomCatalogTabs: RoomCatalogFilter[] = ["All", "Room", "Villa", "Suite"];

const RoomCatalogScreen: React.FC = () => {
  const {
    heroImage,
    filter,
    selectedRoom,
    selectedImages,
    displayedImageIndex,
    filteredRooms,
    setFilter,
    setSelectedImageIndex,
    openRoomDetail,
    closeRoomDetail,
    showNextImage,
    showPrevImage,
    navigateToBooking,
  } = useRoomCatalogPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <div
        style={{ backgroundImage: `url(${heroImage})` }}
        className="relative flex w-full flex-col items-center overflow-hidden bg-[#1A1108] bg-cover bg-center bg-no-repeat px-4 py-20"
      >
        <div className="absolute inset-0 z-0 bg-black/40"></div>
        <div className="absolute inset-0 z-0 bg-linear-to-b from-[#1A1108]/40 via-transparent to-[#1A1108]"></div>

        <div className="relative z-10 text-center">
          <h1 className="font-serif text-4xl tracking-wide text-[#BFA054] md:text-5xl">Our Accommodations</h1>
          <div className="mx-auto my-4 h-px w-12 bg-[#BFA054]/50"></div>
          <p className="text-xs font-light uppercase leading-relaxed tracking-[0.2em] text-white/80 md:text-sm">
            เลือกห้องพักที่เหมาะกับการเข้าพักของคุณ
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6 px-4 py-10">
        {roomCatalogTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`border-b-2 pb-2 text-xs uppercase tracking-widest transition-all ${
              filter === tab ? "border-[#BFA054] text-[#BFA054]" : "border-transparent text-gray-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <RoomCatalogGrid
        rooms={filteredRooms}
        onOpenRoomDetail={openRoomDetail}
        onBookRoom={navigateToBooking}
      />

      <RoomDetailModal
        room={selectedRoom}
        selectedImages={selectedImages}
        displayedImageIndex={displayedImageIndex}
        onClose={closeRoomDetail}
        onShowPreviousImage={showPrevImage}
        onShowNextImage={showNextImage}
        onSelectImage={setSelectedImageIndex}
        onBookRoom={navigateToBooking}
      />
    </div>
  );
};

export default RoomCatalogScreen;
