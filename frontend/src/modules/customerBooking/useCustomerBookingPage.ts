import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../shared/hooks/useAuthContext";
import { createBooking } from "../../shared/services/bookingsApi";
import { getRoomTypes } from "../../shared/services/roomTypeApi";
import type { BookingItemInput, CreateBookingData } from "../../shared/types/bookingTypes";
import type { RoomType } from "../../shared/types/roomCategoryTypes";
import { upsertCachedBooking } from "../../shared/utils/bookingCache";
import { getApiErrorMessage } from "../../shared/utils/apiError";
import { resolveImageUrl } from "../../shared/utils/imageUrl";

type BookingLocationState = {
  roomTypeId?: number;
  checkIn?: string;
  checkOut?: string;
};

const createEmptyBookingItem = (roomTypeId = 0): BookingItemInput => ({
  room_type_id: roomTypeId,
  quantity: 1,
});

const emptyBookingForm: CreateBookingData = {
  guest_name: "",
  guest_email: "",
  guest_phone: "",
  check_in: "",
  check_out: "",
  booking_items: [createEmptyBookingItem()],
};

const calculateBookingNights = (checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end.getTime() - start.getTime();

  if (Number.isNaN(diffMs) || diffMs <= 0) return 0;

  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

const getInitialBookingItems = (roomTypeId?: number) => [createEmptyBookingItem(roomTypeId || 0)];

const normalizeBookingItems = (items: BookingItemInput[]) => {
  const mergedItems = new Map<number, number>();

  items.forEach((item) => {
    const roomTypeId = Number(item.room_type_id);
    const quantity = Number(item.quantity);

    if (!roomTypeId || quantity <= 0) {
      return;
    }

    mergedItems.set(roomTypeId, (mergedItems.get(roomTypeId) || 0) + quantity);
  });

  return Array.from(mergedItems.entries()).map(([room_type_id, quantity]) => ({
    room_type_id,
    quantity,
  }));
};

export const useCustomerBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isInitialized } = useAuthContext();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [form, setForm] = useState<CreateBookingData>(emptyBookingForm);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const state = location.state as BookingLocationState | null;
    const initialRoomTypeId = Number(searchParams.get("roomTypeId") || state?.roomTypeId || 0);

    setForm((prev) => ({
      ...prev,
      booking_items: getInitialBookingItems(initialRoomTypeId),
      check_in: searchParams.get("checkIn") || state?.checkIn || "",
      check_out: searchParams.get("checkOut") || state?.checkOut || "",
    }));
  }, [location.search, location.state]);

  useEffect(() => {
    if (!isInitialized || !user) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      guest_name: prev.guest_name || user.full_name || "",
      guest_email: prev.guest_email || user.email || "",
      guest_phone: prev.guest_phone || user.phone || "",
    }));
  }, [isInitialized, user]);

  useEffect(() => {
    getRoomTypes()
      .then((data) => setRoomTypes(data.filter((roomType) => roomType.is_active)))
      .finally(() => setLoading(false));
  }, []);

  const roomTypeById = useMemo(
    () => new Map(roomTypes.map((roomType) => [roomType.id, roomType])),
    [roomTypes],
  );

  const bookingItems = useMemo(() => form.booking_items || [], [form.booking_items]);
  const primaryBookingItem = bookingItems.find((item) => item.room_type_id > 0) || bookingItems[0] || null;
  const selectedRoomType = primaryBookingItem
    ? roomTypeById.get(primaryBookingItem.room_type_id) || null
    : null;

  const nights = useMemo(
    () => calculateBookingNights(form.check_in, form.check_out),
    [form.check_in, form.check_out],
  );

  const estimatedTotal = useMemo(() => {
    if (nights <= 0) return 0;

    return bookingItems.reduce((sum, item) => {
      const roomType = roomTypeById.get(item.room_type_id);
      if (!roomType) return sum;
      return sum + roomType.price * nights * item.quantity;
    }, 0);
  }, [bookingItems, nights, roomTypeById]);

  const totalRooms = useMemo(
    () => bookingItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [bookingItems],
  );

  const galleryImages = useMemo(() => {
    if (!selectedRoomType?.images?.length) {
      return ["/logo.png"];
    }

    return selectedRoomType.images.map((image) => resolveImageUrl(image.image_url));
  }, [selectedRoomType]);

  const isSummaryPlaceholder = !selectedRoomType?.images?.length;

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [selectedRoomType?.id]);

  const primaryRoomImage = galleryImages[selectedImageIndex] || galleryImages[0] || "/logo.png";
  const selectedRoomTypeIds = bookingItems
    .map((item) => item.room_type_id)
    .filter((roomTypeId) => roomTypeId > 0);
  const canAddMoreRoomTypes = selectedRoomTypeIds.length < roomTypes.length;

  const showPreviousRoomImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const showNextRoomImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const updateFormField = <K extends keyof CreateBookingData>(field: K, value: CreateBookingData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateBookingItem = (index: number, field: keyof BookingItemInput, value: number) => {
    setForm((prev) => ({
      ...prev,
      booking_items: (prev.booking_items || []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addBookingItem = () => {
    setForm((prev) => {
      const usedRoomTypeIds = new Set((prev.booking_items || []).map((item) => item.room_type_id));
      const nextAvailableRoomType = roomTypes.find((roomType) => !usedRoomTypeIds.has(roomType.id));

      return {
        ...prev,
        booking_items: [...(prev.booking_items || []), createEmptyBookingItem(nextAvailableRoomType?.id || 0)],
      };
    });
  };

  const removeBookingItem = (index: number) => {
    setForm((prev) => {
      const nextItems = (prev.booking_items || []).filter((_, itemIndex) => itemIndex !== index);
      return {
        ...prev,
        booking_items: nextItems.length > 0 ? nextItems : [createEmptyBookingItem()],
      };
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (nights <= 0) {
      await Swal.fire({
        icon: "warning",
        title: "วันเข้าพักไม่ถูกต้อง",
        text: "กรุณาเลือกวันเช็คเอาท์ให้มากกว่าวันเช็คอิน",
      });
      return;
    }

    const normalizedBookingItems = normalizeBookingItems(bookingItems);

    if (normalizedBookingItems.length === 0) {
      await Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกประเภทห้องพัก",
        text: "อย่างน้อยต้องมีประเภทห้องพัก 1 รายการก่อนยืนยันการจอง",
      });
      return;
    }

    try {
      setSaving(true);

      const payload: CreateBookingData = {
        guest_name: form.guest_name,
        guest_email: form.guest_email,
        guest_phone: form.guest_phone,
        check_in: form.check_in,
        check_out: form.check_out,
        booking_items: normalizedBookingItems,
      };

      const booking = await createBooking(payload);

      if (!user) {
        upsertCachedBooking(booking);
      }

      await Swal.fire({
        icon: "success",
        title: "จองห้องพักสำเร็จ",
        html: `รหัสการจอง: <b>${booking.booking_code}</b><br/>คุณสามารถแนบสลิปการชำระเงินภายหลังได้ที่หน้าติดตามการจอง`,
        confirmButtonColor: "#BFA054",
      });

      const trackingSearch = new URLSearchParams();
      trackingSearch.set("bookingCode", booking.booking_code);
      trackingSearch.set("guestEmail", booking.guest_email);

      navigate(user ? "/booking-tracking" : `/booking-tracking?${trackingSearch.toString()}`);
    } catch (error: unknown) {
      await Swal.fire({
        icon: "error",
        title: "จองห้องพักไม่สำเร็จ",
        text: getApiErrorMessage(error, "กรุณาลองใหม่อีกครั้ง"),
      });
    } finally {
      setSaving(false);
    }
  };

  return {
    user,
    roomTypes,
    roomTypeById,
    loading,
    saving,
    selectedImageIndex,
    form,
    selectedRoomType,
    nights,
    totalRooms,
    estimatedTotal,
    galleryImages,
    isSummaryPlaceholder,
    primaryRoomImage,
    canAddMoreRoomTypes,
    setSelectedImageIndex,
    updateFormField,
    updateBookingItem,
    addBookingItem,
    removeBookingItem,
    handleSubmit,
    showPreviousRoomImage,
    showNextRoomImage,
    navigateBack: () => navigate(-1),
  };
};
