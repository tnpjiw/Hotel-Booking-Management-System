import React from "react";
import { Shield } from "lucide-react";
import { useAccountManagementPage } from "./useAccountManagementPage";
import { AdminUsersSection, CustomerUsersTable } from "./UserManagementSections";
import { CreateAdminModal, EditUserModal } from "./UserManagementModals";

const AccountManagementScreen: React.FC = () => {
  const {
    loading,
    error,
    search,
    adminFilter,
    customerFilter,
    isAdminModalOpen,
    isEditModalOpen,
    editingUser,
    adminForm,
    editForm,
    creatingAdmin,
    updatingUser,
    admins,
    customers,
    setSearch,
    setAdminFilter,
    setCustomerFilter,
    openAdminModal,
    closeAdminModal,
    openEditModal,
    closeEditModal,
    updateAdminForm,
    updateEditForm,
    handleCreateAdmin,
    handleUpdateUser,
    handleDeactivate,
    handleReactivate,
  } = useAccountManagementPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 font-sans text-[#3b2a14] sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Account Control</p>
          <h1 className="font-serif text-3xl font-bold italic sm:text-4xl">จัดการบัญชีผู้ใช้งาน</h1>
        </div>
        <button onClick={openAdminModal} className="flex items-center gap-2 rounded-2xl bg-[#3b2a14] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-black">
          <Shield size={16} /> + เพิ่มแอดมิน
        </button>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <AdminUsersSection
        admins={admins}
        loading={loading}
        filter={adminFilter}
        onFilterChange={setAdminFilter}
        onEdit={openEditModal}
        onDeactivate={handleDeactivate}
        onReactivate={handleReactivate}
      />

      <hr className="mb-12 border-gray-100" />

      <CustomerUsersTable
        customers={customers}
        loading={loading}
        filter={customerFilter}
        search={search}
        onFilterChange={setCustomerFilter}
        onSearchChange={setSearch}
        onEdit={openEditModal}
        onDeactivate={handleDeactivate}
        onReactivate={handleReactivate}
      />

      <CreateAdminModal open={isAdminModalOpen} form={adminForm} creating={creatingAdmin} onClose={closeAdminModal} onSubmit={handleCreateAdmin} onChange={updateAdminForm} />
      <EditUserModal open={isEditModalOpen} user={editingUser} form={editForm} updating={updatingUser} onClose={closeEditModal} onSubmit={handleUpdateUser} onChange={updateEditForm} />
    </div>
  );
};

export default AccountManagementScreen;
