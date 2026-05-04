import React from "react";
import { Plus } from "lucide-react";
import { RoomTypeFormModal } from "./RoomTypeFormModal";
import { useRoomTypesManagementPage } from "./useRoomTypesManagementPage";

const RoomTypesManagementScreen: React.FC = () => {
  const {
    roomTypes,
    loading,
    isModalOpen,
    editId,
    form,
    saving,
    uploading,
    error,
    previewImages,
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
  } = useRoomTypesManagementPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 font-sans text-[#3b2a14] sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Management</p>
          <h1 className="text-3xl font-bold italic font-serif">ประเภทห้องพัก</h1>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 rounded-xl bg-[#BFA054] px-5 py-3 text-base font-semibold text-white shadow-lg shadow-[#BFA054]/20 transition-all hover:bg-[#a88d4a]">
          <Plus size={18} /> เพิ่มประเภทห้องพักใหม่
        </button>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {loading ? (
          <div className="text-sm text-gray-400">กำลังโหลด...</div>
        ) : (
          roomTypes.map((roomType) => (
            <div key={roomType.id} className="overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-sm transition-all duration-500 hover:shadow-xl">
              <div className="relative h-56 overflow-hidden bg-[#5D4037]">
                <img src={getPrimaryImage(roomType)} alt={roomType.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-black/10" />
                <div className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#3b2a14] shadow-sm">{roomType.images.length} รูป</div>
                <div className="absolute right-6 top-6 rounded-full border border-white/30 bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">{roomType.is_active ? "เปิดใช้งาน" : "ปิดใช้งาน"}</div>
              </div>

              <div className="p-5 sm:p-6 lg:p-8">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="mb-1 text-xl font-bold">{roomType.name}</h3>
                    <p className="text-sm font-bold italic text-[#BFA054]">฿{roomType.price.toLocaleString()} <span className="text-xs not-italic text-gray-400">/คืน</span></p>
                  </div>
                </div>

                <p className="mb-6 text-sm leading-relaxed text-gray-500">{roomType.description}</p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => openEdit(roomType)} className="flex-1 rounded-2xl border border-gray-100 py-3.5 text-sm font-semibold text-gray-500 transition-all hover:bg-gray-50">แก้ไขข้อมูล</button>
                  <button type="button" onClick={() => void handleDelete(roomType.id)} className="flex-1 rounded-2xl bg-red-50 py-3.5 text-sm font-semibold text-red-400 transition-all hover:bg-red-100">ปิดใช้งาน</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <RoomTypeFormModal
        isOpen={isModalOpen}
        editId={editId}
        form={form}
        previewImages={previewImages}
        saving={saving}
        uploading={uploading}
        onClose={closeModal}
        onSave={handleSave}
        onFieldChange={updateFormField}
        onRemoveImage={removeImageField}
        onAppendFiles={appendUploadedFiles}
        onUploadImage={handleUploadImage}
      />
    </div>
  );
};

export default RoomTypesManagementScreen;
