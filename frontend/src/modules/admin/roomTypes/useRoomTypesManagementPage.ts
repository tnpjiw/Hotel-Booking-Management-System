import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import * as roomTypeApi from "../../../shared/services/roomTypeApi";
import type { CreateRoomTypeData, RoomType } from "../../../shared/types/roomCategoryTypes";
import { getApiErrorMessage } from "../../../shared/utils/apiError";
import { resolveImageUrl } from "../../../shared/utils/imageUrl";
import { validateImageFile, validateImageFiles } from "../../../shared/utils/imageUploadValidation";
import {
  MAX_ROOM_TYPE_IMAGES,
  MAX_ROOM_TYPE_IMAGE_BYTES,
  createEmptyRoomTypeForm,
  createImageItem,
  createRoomTypeFormFromRoomType,
  fileToDataUrl,
  hasImageContent,
  normalizeRoomTypeImages,
  withSequentialSortOrder,
  type RoomTypeFormState,
} from "./roomTypeManagement.utils";

export const useRoomTypesManagementPage = () => {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<RoomTypeFormState>(createEmptyRoomTypeForm());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    roomTypeApi
      .getRoomTypes()
      .then(setRoomTypes)
      .catch((loadError: unknown) => setError(getApiErrorMessage(loadError, "โหลดข้อมูลประเภทห้องพักไม่สำเร็จ")))
      .finally(() => setLoading(false));
  }, []);

  const previewImages = useMemo(
    () => form.images.map((image) => image.upload_data || resolveImageUrl(image.image_url)).filter(Boolean),
    [form.images],
  );

  const closeModal = () => { setIsModalOpen(false); setError(""); };
  const openAdd = () => {
    setEditId(null);
    setForm(createEmptyRoomTypeForm());
    setError("");
    setIsModalOpen(true);
  };
  const openEdit = (roomType: RoomType) => {
    setEditId(roomType.id);
    setForm(createRoomTypeFormFromRoomType(roomType));
    setError("");
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "ยืนยันการปิดใช้งานประเภทห้องพัก",
      text: "ประเภทห้องพักนี้จะถูกซ่อนจากหน้าลูกค้า แต่ข้อมูลเดิมยังคงอยู่",
      showCancelButton: true,
      confirmButtonText: "ปิดใช้งาน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#7f1d1d",
    });
    if (!isConfirmed) return;

    try {
      await roomTypeApi.deleteRoomType(id);
      setRoomTypes((prev) => prev.map((roomType) => (roomType.id === id ? { ...roomType, is_active: false } : roomType)));
    } catch (deleteError: unknown) {
      setError(getApiErrorMessage(deleteError, "ปิดใช้งานประเภทห้องพักไม่สำเร็จ"));
    }
  };

  const updateFormField = <K extends keyof RoomTypeFormState>(field: K, value: RoomTypeFormState[K]) => setForm((prev) => ({ ...prev, [field]: value }));

  const removeImageField = (index: number) => {
    setForm((prev) => {
      const nextImages = prev.images.filter((_, imageIndex) => imageIndex !== index);
      return { ...prev, images: nextImages.length > 0 ? withSequentialSortOrder(nextImages) : [createImageItem()] };
    });
  };

  const appendUploadedFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    try {
      validateImageFiles(fileList, { fieldLabel: "รูปประเภทห้องพัก", maxBytes: MAX_ROOM_TYPE_IMAGE_BYTES });
      setUploading(true);
      const uploadedImages = await Promise.all(fileList.map(async (file) => createImageItem({
        upload_data: await fileToDataUrl(file),
        file_name: file.name,
        mime_type: file.type,
      })));

      const shouldReplaceEmpty = form.images.length === 1 && !hasImageContent(form.images[0]);
      const nextImages = [...(shouldReplaceEmpty ? [] : form.images), ...uploadedImages];
      if (nextImages.length > MAX_ROOM_TYPE_IMAGES) throw new Error(`เพิ่มรูปได้สูงสุด ${MAX_ROOM_TYPE_IMAGES} รูป`);

      setForm((prev) => ({
        ...prev,
        images: withSequentialSortOrder([...(shouldReplaceEmpty ? [] : prev.images), ...uploadedImages]),
      }));
    } catch (uploadError: unknown) {
      setError(getApiErrorMessage(uploadError, "อัปโหลดรูปประเภทห้องพักไม่สำเร็จ"));
    } finally {
      setUploading(false);
    }
  };

  const handleUploadImage = async (index: number, file?: File | null) => {
    if (!file) return;

    try {
      validateImageFile(file, { fieldLabel: "รูปประเภทห้องพัก", maxBytes: MAX_ROOM_TYPE_IMAGE_BYTES });
      setUploading(true);
      const uploadData = await fileToDataUrl(file);
      setForm((prev) => ({
        ...prev,
        images: prev.images.map((image, imageIndex) =>
          imageIndex === index
            ? { ...image, upload_data: uploadData, file_name: file.name, mime_type: file.type, sort_order: index }
            : image,
        ),
      }));
    } catch (uploadError: unknown) {
      setError(getApiErrorMessage(uploadError, "อัปโหลดรูปประเภทห้องพักไม่สำเร็จ"));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.description) return setError("กรุณากรอกชื่อประเภทห้องพัก ราคา และรายละเอียดให้ครบ");
    const normalizedImages = normalizeRoomTypeImages(form.images);
    if (normalizedImages.length === 0) return setError("กรุณาเพิ่มรูปประเภทห้องพักอย่างน้อย 1 รูป");

    setSaving(true);
    setError("");

    try {
      const payload: CreateRoomTypeData = {
        name: form.name,
        price: form.price,
        description: form.description,
        is_active: form.is_active,
        images: normalizedImages,
      };

      if (editId !== null) {
        const updated = await roomTypeApi.updateRoomType(editId, payload);
        setRoomTypes((prev) => prev.map((roomType) => (roomType.id === updated.id ? updated : roomType)));
      } else {
        const created = await roomTypeApi.createRoomType(payload);
        setRoomTypes((prev) => [...prev, created]);
      }

      closeModal();
    } catch (saveError: unknown) {
      setError(getApiErrorMessage(saveError, "บันทึกประเภทห้องพักไม่สำเร็จ"));
    } finally {
      setSaving(false);
    }
  };

  const getPrimaryImage = (roomType: RoomType) => resolveImageUrl(roomType.images[0]?.image_url);

  return {
    roomTypes,
    loading,
    isModalOpen,
    editId,
    form,
    saving,
    uploading,
    error,
    previewImages,
    setError,
    openAdd,
    openEdit,
    closeModal,
    handleDelete,
    updateFormField,
    removeImageField,
    appendUploadedFiles,
    handleUploadImage,
    handleSave,
    getPrimaryImage,
  };
};
