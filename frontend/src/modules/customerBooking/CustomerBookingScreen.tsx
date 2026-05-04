import React from "react";
import { CustomerBookingFormSection } from "./CustomerBookingFormSection";
import { CustomerBookingSummarySection } from "./CustomerBookingSummarySection";
import { useCustomerBookingPage } from "./useCustomerBookingPage";

const CustomerBookingScreen: React.FC = () => {
  const {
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
    navigateBack,
  } = useCustomerBookingPage();

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-6 sm:py-10 xl:px-8">
      <div className="mx-auto grid max-w-[1380px] gap-6 lg:grid-cols-[1.22fr,0.78fr] xl:gap-8">
        <CustomerBookingFormSection
          userName={user?.full_name}
          roomTypes={roomTypes}
          loading={loading}
          saving={saving}
          form={form}
          nights={nights}
          canAddMoreRoomTypes={canAddMoreRoomTypes}
          onSubmit={handleSubmit}
          onBack={navigateBack}
          onFieldChange={updateFormField}
          onBookingItemChange={updateBookingItem}
          onAddBookingItem={addBookingItem}
          onRemoveBookingItem={removeBookingItem}
        />

        <CustomerBookingSummarySection
          form={form}
          nights={nights}
          totalRooms={totalRooms}
          estimatedTotal={estimatedTotal}
          roomTypeById={roomTypeById}
          selectedRoomType={selectedRoomType}
          galleryImages={galleryImages}
          primaryRoomImage={primaryRoomImage}
          isSummaryPlaceholder={isSummaryPlaceholder}
          selectedImageIndex={selectedImageIndex}
          onSelectImage={setSelectedImageIndex}
          onShowPreviousImage={showPreviousRoomImage}
          onShowNextImage={showNextRoomImage}
        />
      </div>
    </main>
  );
};

export default CustomerBookingScreen;
