import React from "react";
import { BookingsTable } from "./BookingsTable";
import { BookingDetailsModal } from "./BookingDetailsModal";
import { CreateBookingModal } from "./CreateBookingModal";
import { useBookingsAdminPage } from "./useBookingsAdminPage";

const BookingsManagementScreen: React.FC = () => {
  const {
    loading,
    actionLoading,
    error,
    search,
    currentPage,
    roomTypes,
    isCreateOpen,
    isEditOpen,
    createForm,
    guestForm,
    roomAssignments,
    selectedBooking,
    pages,
    stats,
    nights,
    filteredCount,
    paginatedBookings,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    setCurrentPage,
    setSearch,
    updateCreateForm,
    updateGuestForm,
    updateRoomAssignment,
    submitCreateBooking,
    submitGuestUpdate,
    submitRoomUpdate,
    confirmPayment,
    checkInBooking,
    checkOutBooking,
    cancelBooking,
    getAvailabilityBreakdown,
  } = useBookingsAdminPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 font-sans text-[#3b2a14] sm:p-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
            Booking Management
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">รายการจองห้องพัก</h1>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border border-gray-100 border-l-4 bg-white p-6 shadow-sm ${stat.color}`}
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
              {stat.label}
            </p>
            <h2 className="font-serif text-3xl font-bold italic leading-none text-[#3b2a14] sm:text-[2rem]">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      <BookingsTable
        bookings={paginatedBookings}
        loading={loading}
        search={search}
        currentPage={currentPage}
        pages={pages}
        filteredCount={filteredCount}
        actionLoading={actionLoading}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onPageChange={setCurrentPage}
        onOpenCreate={openCreateModal}
        onOpenDetails={openEditModal}
        onConfirmPayment={confirmPayment}
        onCheckIn={checkInBooking}
        onCheckOut={checkOutBooking}
        onCancel={cancelBooking}
      />

      <CreateBookingModal
        open={isCreateOpen}
        form={createForm}
        roomTypes={roomTypes}
        nights={nights}
        actionLoading={actionLoading}
        onClose={closeCreateModal}
        onSubmit={submitCreateBooking}
        onChange={updateCreateForm}
      />

      <BookingDetailsModal
        open={isEditOpen}
        booking={selectedBooking}
        actionLoading={actionLoading}
        guestForm={guestForm}
        roomAssignments={roomAssignments}
        onClose={closeEditModal}
        onGuestFieldChange={updateGuestForm}
        onRoomAssignmentChange={updateRoomAssignment}
        onSubmitGuestUpdate={submitGuestUpdate}
        onSubmitRoomUpdate={submitRoomUpdate}
        getRoomAvailabilityBreakdown={getAvailabilityBreakdown}
      />
    </div>
  );
};

export default BookingsManagementScreen;
