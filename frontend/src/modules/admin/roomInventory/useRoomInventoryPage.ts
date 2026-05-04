import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import * as roomTypeApi from "../../../shared/services/roomTypeApi";
import * as roomsApi from "../../../shared/services/roomsApi";
import type { RoomType } from "../../../shared/types/roomCategoryTypes";
import type { CreateRoomData, Room } from "../../../shared/types/roomInventoryTypes";
import { getApiErrorMessage } from "../../../shared/utils/apiError";

const createEmptyRoomForm = (roomTypeId = 0): CreateRoomData => ({
  room_number: "",
  room_type_id: roomTypeId,
  status: "available",
  is_active: true,
});

export const useRoomInventoryPage = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<CreateRoomData>(createEmptyRoomForm());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([roomsApi.getRooms(), roomTypeApi.getRoomTypes()])
      .then(([roomData, roomTypeData]) => {
        setRooms(roomData);
        setRoomTypes(roomTypeData);

        if (roomTypeData.length > 0) {
          setForm((prev) => ({ ...prev, room_type_id: roomTypeData[0].id }));
        }
      })
      .catch((loadError: unknown) =>
        setError(getApiErrorMessage(loadError, "โหลดข้อมูลไม่สำเร็จ")),
      )
      .finally(() => setLoading(false));
  }, []);

  const filteredRooms = useMemo(
    () =>
      rooms.filter(
        (room) => !search || room.room_number.toLowerCase().includes(search.toLowerCase()),
      ),
    [rooms, search],
  );

  const closeModal = () => setModalOpen(false);

  const openAdd = () => {
    setEditId(null);
    setForm(createEmptyRoomForm(roomTypes[0]?.id ?? 0));
    setError("");
    setModalOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditId(room.id);
    setForm({
      room_number: room.room_number,
      room_type_id: room.room_type_id,
      status: room.status,
      is_active: room.is_active,
    });
    setError("");
    setModalOpen(true);
  };

  const updateFormField = <K extends keyof CreateRoomData>(field: K, value: CreateRoomData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDelete = async (id: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "ยืนยันการปิดใช้งานห้องพัก",
      text: "ห้องนี้จะไม่แสดงเป็นห้องที่พร้อมใช้งานในระบบ",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการปิดใช้งาน",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#7f1d1d",
    });

    if (!isConfirmed) return;

    try {
      await roomsApi.deleteRoom(id);
      setRooms((prev) =>
        prev.map((room) => (room.id === id ? { ...room, is_active: false } : room)),
      );
    } catch (deleteError: unknown) {
      setError(getApiErrorMessage(deleteError, "ปิดใช้งานห้องไม่สำเร็จ"));
    }
  };

  const handleSave = async () => {
    if (!form.room_number || !form.room_type_id) {
      setError("กรุณากรอกหมายเลขห้องและประเภทห้อง");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editId !== null) {
        const updated = await roomsApi.updateRoom(editId, form);
        setRooms((prev) => prev.map((room) => (room.id === updated.id ? updated : room)));
      } else {
        const created = await roomsApi.createRoom(form);
        setRooms((prev) => [...prev, created]);
      }

      setModalOpen(false);
    } catch (saveError: unknown) {
      setError(getApiErrorMessage(saveError, "บันทึกไม่สำเร็จ"));
    } finally {
      setSaving(false);
    }
  };

  const getRoomTypeName = (roomTypeId: number) =>
    roomTypes.find((roomType) => roomType.id === roomTypeId)?.name ?? "-";

  return {
    roomTypes,
    loading,
    search,
    error,
    modalOpen,
    editId,
    form,
    saving,
    filteredRooms,
    setSearch,
    closeModal,
    openAdd,
    openEdit,
    updateFormField,
    handleDelete,
    handleSave,
    getRoomTypeName,
  };
};

