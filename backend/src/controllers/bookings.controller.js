import { catchAsync } from "../utils/catchAsync.js";
import * as bookingService from "../services/bookings.service.js";

export const getAllBookings = catchAsync(async (req, res) => {
  const data = await bookingService.getAllBookings();
  res.status(200).json(data);
});

export const getMyBookings = catchAsync(async (req, res) => {
  const data = await bookingService.getMyBookings(req.user);
  res.status(200).json(data);
});

export const getBookingById = catchAsync(async (req, res) => {
  const data = await bookingService.getBookingById(req.params.id, req.user);
  res.status(200).json(data);
});

export const getPaymentSlip = catchAsync(async (req, res) => {
  const { filePath } = await bookingService.getPaymentSlipFile(req.params.id, req.user);
  res.set("Cache-Control", "private, no-store, max-age=0");
  res.sendFile(filePath);
});

export const lookupBooking = catchAsync(async (req, res) => {
  const data = await bookingService.lookupBooking(req.body);
  res.status(200).json(data);
});

export const submitPaymentSlip = catchAsync(async (req, res) => {
  const data = await bookingService.submitPaymentSlip(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: "ส่งสลิปการชำระเงินเรียบร้อยแล้ว",
    data,
  });
});

export const submitPaymentSlipByLookup = catchAsync(async (req, res) => {
  const data = await bookingService.submitPaymentSlipByLookup(req.body);
  res.status(200).json({
    success: true,
    message: "ส่งสลิปการชำระเงินเรียบร้อยแล้ว",
    data,
  });
});

export const createBookings = catchAsync(async (req, res) => {
  const user = req.user || null;
  const data = req.body;
  const newData = await bookingService.createBooking(data, user);
  res.status(201).json(newData);
});

export const updateBookingRooms = catchAsync(async (req, res) => {
  const newData = await bookingService.updateBookingRooms(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "แก้ไขข้อมูลห้องพักในการจองสำเร็จ",
    data: {
      id: newData.id,
      booking_id: newData.booking_id,
      room_id: newData.room_id,
      price_snapshot: newData.price_snapshot,
      num_nights: newData.num_nights,
      subtotal: newData.subtotal,
    },
  });
});

export const updateGuestInfo = catchAsync(async (req, res) => {
  const newData = await bookingService.updateGuestInfo(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: "แก้ไขข้อมูลผู้เข้าพักสำเร็จ",
    data: {
      id: newData.id,
      booking_id: newData.booking_id,
      booking_code: newData.booking_code,
      guest_name: newData.guest_name,
      guest_email: newData.guest_email,
      guest_phone: newData.guest_phone,
    },
  });
});

export const cancelBooking = catchAsync(async (req, res) => {
  const newData = await bookingService.cancelBooking(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: "ยกเลิกการจองสำเร็จ",
    data: {
      booking_id: newData.id,
      status: newData.status,
      cancelled_at: newData.cancelled_at,
      cancellation_reason: newData.cancellation_reason,
    },
  });
});

export const cancelBookingByLookup = catchAsync(async (req, res) => {
  const newData = await bookingService.cancelBookingByLookup(req.body);
  res.status(200).json({
    success: true,
    message: "ยกเลิกการจองสำเร็จ",
    data: {
      booking_id: newData.id,
      booking_code: newData.booking_code,
      status: newData.status,
      cancelled_at: newData.cancelled_at,
      cancellation_reason: newData.cancellation_reason,
    },
  });
});

export const checkIn = catchAsync(async (req, res) => {
  const newData = await bookingService.checkIn(req.params.id);
  res.status(200).json({
    success: true,
    message: "เช็คอินสำเร็จ",
    data: {
      booking_id: newData.id,
      booking_code: newData.booking_code,
      status: newData.status,
      checked_in_at: newData.checked_in_at,
    },
  });
});

export const checkOut = catchAsync(async (req, res) => {
  const newData = await bookingService.checkOut(req.params.id);
  res.status(200).json({
    success: true,
    message: "เช็คเอาท์สำเร็จ",
    data: {
      booking_id: newData.id,
      booking_code: newData.booking_code,
      status: newData.status,
      checked_out_at: newData.checked_out_at,
    },
  });
});

export const confirmPayment = catchAsync(async (req, res) => {
  const newData = await bookingService.confirmPayment(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: "ยืนยันการชำระเงินสำเร็จ",
    data: {
      booking_id: newData.id,
      booking_code: newData.booking_code,
      payment_status: newData.payment_status,
      status: newData.status,
    },
  });
});
