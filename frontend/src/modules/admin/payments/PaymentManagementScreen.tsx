import React from "react";
import { Bell } from "lucide-react";
import { PaymentDetailsModal } from "./PaymentDetailsModal";
import { PendingPaymentsGrid } from "./PendingPaymentsGrid";
import { ReviewedPaymentsTable } from "./ReviewedPaymentsTable";
import { usePaymentManagementPage } from "./usePaymentManagementPage";

const PaymentManagementScreen: React.FC = () => {
  const {
    loading,
    error,
    actionLoading,
    detailLoading,
    search,
    selectedBooking,
    pendingBookings,
    reviewedBookings,
    stats,
    setSearch,
    openBookingDetail,
    closeBookingDetail,
    approveBooking,
    cancelBooking,
  } = usePaymentManagementPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 font-sans text-[#3b2a14] sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">ตรวจสอบการชำระเงิน</h1>
          <p className="mt-1 text-sm text-gray-500">
            ตรวจสอบสลิปที่ลูกค้าอัปโหลดจากหน้าจอง แล้วอนุมัติหรือยกเลิกรายการได้จากหน้านี้
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative rounded-lg border border-gray-100 bg-white p-2 shadow-sm">
            <Bell size={20} className="text-gray-400" />
            {pendingBookings.length > 0 && (
              <div className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-red-500" />
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border border-gray-100 border-l-4 bg-white p-6 shadow-sm ${stat.color}`}
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
              {stat.label}
            </p>
            <div className="flex items-baseline gap-2">
              <h2 className="text-3xl font-serif font-bold italic">{stat.value}</h2>
              {stat.sub && <span className="text-sm font-medium text-gray-500">{stat.sub}</span>}
            </div>
          </div>
        ))}
      </div>

      <PendingPaymentsGrid
        search={search}
        loading={loading}
        actionLoading={actionLoading}
        pendingBookings={pendingBookings}
        onSearchChange={setSearch}
        onOpenBooking={openBookingDetail}
        onApproveBooking={approveBooking}
        onCancelBooking={cancelBooking}
      />

      <ReviewedPaymentsTable
        reviewedBookings={reviewedBookings}
        onOpenBooking={openBookingDetail}
      />

      <PaymentDetailsModal
        booking={selectedBooking}
        actionLoading={actionLoading || detailLoading}
        detailLoading={detailLoading}
        onClose={closeBookingDetail}
        onApprove={approveBooking}
        onCancel={cancelBooking}
      />
    </div>
  );
};

export default PaymentManagementScreen;
