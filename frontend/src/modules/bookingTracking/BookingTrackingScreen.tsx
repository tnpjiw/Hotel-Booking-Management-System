import React from "react";
import { GuestLookupForm } from "./GuestLookupForm";
import { BookingDetailsPanel } from "./BookingDetailsPanel";
import { BookingListPanel } from "./BookingListPanel";
import { useBookingTrackingPage } from "./useBookingTrackingPage";

const BookingTrackingScreen: React.FC = () => {
  const {
    user,
    loading,
    lookupLoading,
    listLoading,
    slipSubmitting,
    booking,
    bookings,
    lookupForm,
    isGuestMode,
    canCancel,
    canUploadSlip,
    setBooking,
    setLookupForm,
    handleGuestLookup,
    handlePaymentSlipUpload,
    handleCancelBooking,
  } = useBookingTrackingPage();

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.35em] text-[#BFA054]">
            Booking Tracking
          </p>
          <h1 className="font-serif text-3xl text-[#261A0D] sm:text-4xl">ติดตามการจอง</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">
            {isGuestMode
              ? "หากจองแบบ guest คุณสามารถค้นหาจากรหัสการจองและอีเมลที่ใช้ตอนจองได้จากทุกเครื่อง"
              : `รายการจองทั้งหมดของบัญชี ${user?.full_name || "สมาชิก"} จะแสดงที่หน้านี้ทันที`}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr,1.05fr]">
          <section className="rounded-4xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            {isGuestMode && (
              <GuestLookupForm
                lookupLoading={lookupLoading}
                lookupForm={lookupForm}
                onSubmit={handleGuestLookup}
                onChange={setLookupForm}
              />
            )}

            <BookingListPanel
              isGuestMode={isGuestMode}
              listLoading={listLoading}
              bookings={bookings}
              selectedBookingId={booking?.id || null}
              onSelectBooking={setBooking}
            />
          </section>

          <section className="rounded-4xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            <BookingDetailsPanel
              booking={booking}
              isGuestMode={isGuestMode}
              canCancel={canCancel}
              canUploadSlip={canUploadSlip}
              loading={loading}
              slipSubmitting={slipSubmitting}
              onCancelBooking={handleCancelBooking}
              onPaymentSlipUpload={handlePaymentSlipUpload}
            />
          </section>
        </div>
      </div>
    </main>
  );
};

export default BookingTrackingScreen;
