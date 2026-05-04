import React from "react";
import { RoomInventoryFormModal } from "./RoomInventoryFormModal";
import { RoomInventoryTable } from "./RoomInventoryTable";
import { useRoomInventoryPage } from "./useRoomInventoryPage";

const RoomInventoryScreen: React.FC = () => {
  const {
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
  } = useRoomInventoryPage();

  return (
    <div className="mt-2 font-sans">
      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <RoomInventoryTable
        loading={loading}
        search={search}
        rooms={filteredRooms}
        onSearchChange={setSearch}
        onOpenAdd={openAdd}
        onOpenEdit={openEdit}
        onDelete={handleDelete}
        getRoomTypeName={getRoomTypeName}
      />

      <RoomInventoryFormModal
        isOpen={modalOpen}
        editId={editId}
        form={form}
        roomTypes={roomTypes}
        saving={saving}
        onClose={closeModal}
        onSave={handleSave}
        onFieldChange={updateFormField}
      />
    </div>
  );
};

export default RoomInventoryScreen;

