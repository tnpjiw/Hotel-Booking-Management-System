import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import HeroRooms from "../../assets/Hero_Rooms.jpg";
import { getRoomTypes } from "../../shared/services/roomTypeApi";
import type { RoomType } from "../../shared/types/roomCategoryTypes";
import { resolveImageUrl } from "../../shared/utils/imageUrl";

export type RoomCatalogFilter = "All" | "Room" | "Villa" | "Suite";

export type RoomWithDisplay = RoomType & {
  category: Exclude<RoomCatalogFilter, "All">;
  img: string;
};

type RoomCatalogLocationState = {
  roomTypeId?: number;
};

const fallbackRoomCatalogImages = ["/logo.png", "/logo.png", "/logo.png"];

const getRoomCategory = (roomType: RoomType): RoomWithDisplay["category"] => {
  const normalizedName = roomType.name.toLowerCase();

  if (normalizedName.includes("villa")) return "Villa";
  if (normalizedName.includes("suite")) return "Suite";
  return "Room";
};

const buildRoomCatalogItems = (roomTypes: RoomType[]) =>
  roomTypes.map((roomType, index) => ({
    ...roomType,
    category: getRoomCategory(roomType),
    img:
      resolveImageUrl(roomType.images[0]?.image_url) ||
      fallbackRoomCatalogImages[index % fallbackRoomCatalogImages.length] ||
      "/logo.png",
  }));

export const useRoomCatalogPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [filter, setFilter] = useState<RoomCatalogFilter>("All");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    getRoomTypes()
      .then((data) => setRoomTypes(data.filter((roomType) => roomType.is_active)))
      .catch(console.error);
  }, []);

  const roomTags = useMemo<RoomWithDisplay[]>(() => buildRoomCatalogItems(roomTypes), [roomTypes]);

  const locationRoomTypeId = useMemo(() => {
    const state = location.state as RoomCatalogLocationState | null;
    return typeof state?.roomTypeId === "number" ? state.roomTypeId : null;
  }, [location.state]);

  const clearLocationSelection = () => {
    if (locationRoomTypeId !== null) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  };

  const activeRoomId = selectedRoomId ?? locationRoomTypeId;
  const selectedRoom = useMemo(
    () => roomTags.find((room) => room.id === activeRoomId) || null,
    [roomTags, activeRoomId],
  );

  const filteredRooms = filter === "All" ? roomTags : roomTags.filter((room) => room.category === filter);

  const selectedImages = useMemo(() => {
    if (!selectedRoom) return ["/logo.png"];
    if (!selectedRoom.images.length) return [selectedRoom.img];
    return selectedRoom.images.map((image) => resolveImageUrl(image.image_url));
  }, [selectedRoom]);

  const displayedImageIndex = selectedImages[selectedImageIndex] ? selectedImageIndex : 0;

  const openRoomDetail = (room: RoomWithDisplay, imageIndex = 0) => {
    clearLocationSelection();
    setSelectedRoomId(room.id);
    setSelectedImageIndex(imageIndex);
  };

  const closeRoomDetail = () => {
    clearLocationSelection();
    setSelectedRoomId(null);
    setSelectedImageIndex(0);
  };

  const showNextImage = () => {
    if (!selectedRoom) return;
    setSelectedImageIndex((displayedImageIndex + 1) % selectedImages.length);
  };

  const showPrevImage = () => {
    if (!selectedRoom) return;
    setSelectedImageIndex((displayedImageIndex - 1 + selectedImages.length) % selectedImages.length);
  };

  return {
    heroImage: HeroRooms,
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
    navigateToBooking: (roomTypeId: number) => navigate("/booking", { state: { roomTypeId } }),
  };
};