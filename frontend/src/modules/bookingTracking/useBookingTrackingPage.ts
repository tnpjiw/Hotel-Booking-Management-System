import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { useAuthContext } from "../../shared/hooks/useAuthContext";
import {
  cancelBooking,
  getMyBookings,
  lookupBooking,
  submitPaymentSlip,
  submitPaymentSlipByLookup,
} from "../../shared/services/bookingsApi";
import type { Booking } from "../../shared/types/bookingTypes";
import { getCachedBookings, upsertCachedBooking } from "../../shared/utils/bookingCache";
import { getApiErrorMessage } from "../../shared/utils/apiError";
import { validateImageFile } from "../../shared/utils/imageUploadValidation";

type LookupFormState = { booking_code: string; guest_email: string };

const createEmptyLookupForm = (): LookupFormState => ({ booking_code: "", guest_email: "" });
const normalizeLookupForm = (form: LookupFormState): LookupFormState => ({
  booking_code: form.booking_code.trim(),
  guest_email: form.guest_email.trim(),
});
const readLookupFormFromSearch = (search: string): LookupFormState => {
  const searchParams = new URLSearchParams(search);
  return {
    booking_code: searchParams.get("bookingCode")?.trim() || "",
    guest_email: searchParams.get("guestEmail")?.trim() || "",
  };
};
const buildLookupKey = (form: LookupFormState) =>
  form.booking_code && form.guest_email ? `${form.booking_code}|${form.guest_email}` : "";
const mergeGuestBookings = (preferredBooking?: Booking | null) => {
  const cachedBookings = getCachedBookings();
  return preferredBooking
    ? [preferredBooking, ...cachedBookings.filter((item) => item.id !== preferredBooking.id)]
    : cachedBookings;
};
const selectTrackedBooking = (
  items: Booking[],
  currentId?: number | null,
  preferredBooking?: Booking | null,
) => preferredBooking || items.find((item) => item.id === currentId) || items[0] || null;
const canCancelTrackedBooking = (booking: Booking | null, isGuestMode: boolean) =>
  !isGuestMode && booking?.status === "booked" && booking?.payment_status === "pending";
const canUploadTrackedBookingSlip = (booking: Booking | null) =>
  Boolean(booking) && booking?.status === "booked" && booking?.payment_status !== "paid";
const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์สลิปการชำระเงินได้"));
    reader.readAsDataURL(file);
  });

export const useBookingTrackingPage = () => {
  const location = useLocation();
  const { user, isLoggedIn, isInitialized } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [slipSubmitting, setSlipSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [lookupForm, setLookupForm] = useState<LookupFormState>(createEmptyLookupForm);
  const lastAutoLookupKeyRef = useRef("");

  const useAccountBookings = isLoggedIn;
  const isGuestMode = !useAccountBookings;
  const canCancel = useMemo(
    () => canCancelTrackedBooking(booking, isGuestMode),
    [booking, isGuestMode],
  );
  const canUploadSlip = useMemo(() => canUploadTrackedBookingSlip(booking), [booking]);

  const replaceTrackedBooking = useCallback(
    (updatedBooking: Booking) => {
      setBookings((current) => {
        const hasBooking = current.some((item) => item.id === updatedBooking.id);
        const nextBookings = hasBooking
          ? current.map((item) => (item.id === updatedBooking.id ? updatedBooking : item))
          : [updatedBooking, ...current];

        return nextBookings;
      });
      setBooking(updatedBooking);

      if (isGuestMode) {
        upsertCachedBooking(updatedBooking);
      }
    },
    [isGuestMode],
  );

  const loadGuestBookings = useCallback((preferredBooking?: Booking | null) => {
    const mergedBookings = mergeGuestBookings(preferredBooking);
    setBookings(mergedBookings);
    setBooking((current) => selectTrackedBooking(mergedBookings, current?.id, preferredBooking));
    setListLoading(false);
  }, []);

  const loadAccountBookings = useCallback(async () => {
    try {
      setListLoading(true);
      const data = await getMyBookings();
      setBookings(data);
      setBooking((current) => selectTrackedBooking(data, current?.id));
    } finally {
      setListLoading(false);
    }
  }, []);

  const runGuestLookup = useCallback(
    async (
      payload: LookupFormState,
      { showErrorAlert = true }: { showErrorAlert?: boolean } = {},
    ) => {
      try {
        setLookupLoading(true);
        const foundBooking = await lookupBooking(payload);
        upsertCachedBooking(foundBooking);
        loadGuestBookings(foundBooking);
        return foundBooking;
      } catch (error: unknown) {
        if (showErrorAlert) {
          await Swal.fire({
            icon: "error",
            title: "ไม่พบรายการจอง",
            text: getApiErrorMessage(error, "ตรวจสอบรหัสการจองและอีเมลอีกครั้ง แล้วลองใหม่อีกครั้ง"),
          });
        }
        return null;
      } finally {
        setLookupLoading(false);
      }
    },
    [loadGuestBookings],
  );

  useEffect(() => {
    if (!isInitialized) return;
    if (useAccountBookings) {
      void loadAccountBookings();
      return;
    }

    const searchLookupForm = readLookupFormFromSearch(location.search);
    const autoLookupKey = buildLookupKey(searchLookupForm);

    setLookupForm((current) =>
      current.booking_code === searchLookupForm.booking_code &&
      current.guest_email === searchLookupForm.guest_email
        ? current
        : searchLookupForm,
    );
    loadGuestBookings();

    if (autoLookupKey && autoLookupKey !== lastAutoLookupKeyRef.current) {
      lastAutoLookupKeyRef.current = autoLookupKey;
      void runGuestLookup(searchLookupForm, { showErrorAlert: false });
    }
  }, [
    isInitialized,
    useAccountBookings,
    location.search,
    loadAccountBookings,
    loadGuestBookings,
    runGuestLookup,
  ]);

  const handleGuestLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = normalizeLookupForm(lookupForm);

    if (!payload.booking_code || !payload.guest_email) {
      await Swal.fire({
        icon: "warning",
        title: "กรอกข้อมูลให้ครบก่อนค้นหา",
        text: "กรุณากรอกรหัสการจองและอีเมลที่ใช้ตอนจองก่อนดำเนินการต่อ",
      });
      return;
    }

    const foundBooking = await runGuestLookup(payload);
    if (foundBooking) {
      await Swal.fire({
        icon: "success",
        title: "พบรายการจองแล้ว",
        text: `โหลดข้อมูลการจอง ${foundBooking.booking_code} เรียบร้อยแล้ว`,
        timer: 1800,
        showConfirmButton: false,
      });
    }
  };

  const handlePaymentSlipUpload = async (file?: File | null) => {
    if (!booking || !file) return;

    try {
      validateImageFile(file, {
        fieldLabel: "สลิปการชำระเงิน",
        maxBytes: 5 * 1024 * 1024,
      });

      const uploadData = await fileToDataUrl(file);
      setSlipSubmitting(true);

      const guestLookupPayload = normalizeLookupForm({
        booking_code: lookupForm.booking_code || booking.booking_code,
        guest_email: lookupForm.guest_email || booking.guest_email,
      });

      const updatedBooking = isGuestMode
        ? (
            await submitPaymentSlipByLookup({
              ...guestLookupPayload,
              payment_slip_upload: uploadData,
              payment_slip_file_name: file.name,
            })
          ).data
        : (
            await submitPaymentSlip(booking.id, {
              payment_slip_upload: uploadData,
              payment_slip_file_name: file.name,
            })
          ).data;

      if (isGuestMode) {
        setLookupForm(guestLookupPayload);
      }
      replaceTrackedBooking(updatedBooking);

      await Swal.fire({
        icon: "success",
        title: "ส่งสลิปเรียบร้อยแล้ว",
        text: "ระบบบันทึกสลิปของคุณแล้ว ตอนนี้อยู่ระหว่างรอแอดมินตรวจสอบ",
      });
    } catch (error: unknown) {
      await Swal.fire({
        icon: "error",
        title: "ส่งสลิปไม่สำเร็จ",
        text: getApiErrorMessage(error, "กรุณาลองใหม่อีกครั้ง"),
      });
    } finally {
      setSlipSubmitting(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!booking || isGuestMode) return;

    const { isConfirmed, value } = await Swal.fire({
      title: "ยืนยันการยกเลิกการจอง",
      input: "text",
      inputLabel: "เหตุผลการยกเลิก (ไม่บังคับ)",
      inputPlaceholder: "เช่น แผนการเดินทางเปลี่ยน",
      showCancelButton: true,
      confirmButtonText: "ยืนยันการยกเลิก",
      cancelButtonText: "ปิด",
      confirmButtonColor: "#7f1d1d",
    });
    if (!isConfirmed) return;

    try {
      setLoading(true);
      await cancelBooking(booking.id, value || undefined);
      await loadAccountBookings();
      await Swal.fire({
        icon: "success",
        title: "ยกเลิกการจองเรียบร้อยแล้ว",
        text: "สถานะรายการจองถูกอัปเดตแล้ว",
      });
    } catch (error: unknown) {
      await Swal.fire({
        icon: "error",
        title: "ยกเลิกการจองไม่สำเร็จ",
        text: getApiErrorMessage(error, "กรุณาลองใหม่อีกครั้ง"),
      });
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
};
