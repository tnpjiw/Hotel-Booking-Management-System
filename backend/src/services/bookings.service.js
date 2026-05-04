import pool from "../config/db.js";
import * as bookingModel from "../models/bookings.model.js";
import * as roomTypeModel from "../models/room-type.model.js";
import AppError from "../utils/AppError.js";
import {
  validateBooking,
  validateBookingLookupInput,
  validateGuestContactInfo,
  validatePaymentSlipInput,
} from "./../validators/bookings.validator.js";
import { checkAvailableRoom } from "./../utils/checkAvailableRoom.js";
import {
  deletePaymentSlipByUrl,
  isManagedPaymentSlipUrl,
  resolveManagedPaymentSlipPath,
  savePaymentSlip,
} from "../utils/payment-slip-storage.js";
import { sendBookingStatusEmail } from "./email.service.js";

const BOOKING_PAYMENT_EXPIRY_MINUTES = Number(
  process.env.BOOKING_PAYMENT_EXPIRY_MINUTES || 30,
);

const expireStalePendingBookings = async () => {
  const expiredBookings = await bookingModel.expireStalePendingBookings(
    BOOKING_PAYMENT_EXPIRY_MINUTES,
  );

  return expiredBookings.length;
};

const normalizeBookingItems = (data) => {
  if (Array.isArray(data.booking_items) && data.booking_items.length > 0) {
    const mergedItems = new Map();

    data.booking_items.forEach((item) => {
      const roomTypeId = Number(item.room_type_id);
      const quantity = Number(item.quantity);
      const currentQuantity = mergedItems.get(roomTypeId) || 0;
      mergedItems.set(roomTypeId, currentQuantity + quantity);
    });

    return Array.from(mergedItems.entries()).map(([room_type_id, quantity]) => ({
      room_type_id,
      quantity,
    }));
  }

  return [
    {
      room_type_id: Number(data.room_type_id),
      quantity: Number(data.quantity),
    },
  ];
};

const assertBookingAcceptsPaymentSlip = (booking) => {
  if (booking.status !== "booked") {
    throw new AppError("ไม่สามารถแนบสลิปให้รายการจองนี้ได้", 400);
  }

  if (booking.payment_status === "paid") {
    throw new AppError("รายการนี้ได้รับการยืนยันการชำระเงินแล้ว", 400);
  }
};

const assertBookingAccess = (booking, user) => {
  if (!user) {
    throw new AppError("กรุณาเข้าสู่ระบบก่อนใช้งาน", 401);
  }

  if (user.role === "admin") {
    return;
  }

  if (!booking.users_id || booking.users_id !== user.id) {
    throw new AppError("คุณไม่มีสิทธิ์เข้าถึงรายการจองนี้", 403);
  }
};

export const getAllBookings = async () => {
  await expireStalePendingBookings();
  return await bookingModel.findAll();
};

export const getMyBookings = async (user) => {
  await expireStalePendingBookings();

  if (!user) {
    throw new AppError("กรุณาเข้าสู่ระบบก่อนใช้งาน", 401);
  }

  return await bookingModel.findByUserId(user.id);
};

export const getBookingById = async (id, user) => {
  await expireStalePendingBookings();
  const data = await bookingModel.findById(id);

  if (!data) {
    throw new AppError("ไม่พบหมายเลขการจอง", 404);
  }

  assertBookingAccess(data, user);
  return data;
};

export const getPaymentSlipFile = async (id, user) => {
  await expireStalePendingBookings();
  const booking = await bookingModel.findById(id);

  if (!booking) {
    throw new AppError("ไม่พบหมายเลขการจอง", 404);
  }

  assertBookingAccess(booking, user);

  if (!booking.payment_slip_url || !isManagedPaymentSlipUrl(booking.payment_slip_url)) {
    throw new AppError("ไม่พบสลิปการชำระเงิน", 404);
  }

  return {
    booking,
    filePath: resolveManagedPaymentSlipPath(booking.payment_slip_url),
  };
};

export const lookupBooking = async (data) => {
  await expireStalePendingBookings();
  validateBookingLookupInput(data);

  const booking = await bookingModel.findByCodeAndContact(
    data.booking_code,
    data.guest_email?.trim() || null,
    data.guest_phone?.trim() || null,
  );

  if (!booking) {
    throw new AppError("ไม่พบรายการจองที่ตรงกับข้อมูลที่กรอก", 404);
  }

  return booking;
};

export const createBooking = async (data, user) => {
  await expireStalePendingBookings();
  const client = await pool.connect();
  let paymentSlipUrl = null;

  try {
    await client.query("BEGIN");

    const { check_in, check_out } = data;
    const normalizedBookingData = {
      ...data,
      guest_name: data.guest_name?.trim() || user?.full_name || "",
      guest_email: data.guest_email?.trim() || user?.email || "",
      guest_phone: data.guest_phone?.trim() || user?.phone || "",
      booking_items: normalizeBookingItems(data),
    };
    const nights =
      (new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24);

    validateBooking(normalizedBookingData);

    const booking_code =
      Date.now().toString(36).slice(-4).toUpperCase() +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    let totalPrice = 0;
    const roomAssignments = [];

    for (const bookingItem of normalizedBookingData.booking_items) {
      const roomType = await roomTypeModel.findById(bookingItem.room_type_id);

      if (!roomType) {
        throw new AppError("ไม่พบประเภทห้อง", 404);
      }

      const availableRooms = await checkAvailableRoom(
        client,
        bookingItem.room_type_id,
        check_in,
        check_out,
        bookingItem.quantity,
      );

      if (availableRooms.length < bookingItem.quantity) {
        throw new AppError(`ห้องพักประเภท ${roomType.name} ไม่เพียงพอ`, 400);
      }

      totalPrice += roomType.price * nights * bookingItem.quantity;
      roomAssignments.push(
        ...availableRooms.map((room) => ({
          room_id: room.id,
          price_snapshot: roomType.price,
          num_nights: nights,
        })),
      );
    }

    const bookingData = {
      ...normalizedBookingData,
      booking_code,
      total_price: totalPrice,
      users_id: user ? user.id : null,
    };

    const booking = await bookingModel.createBooking(client, bookingData);

    await bookingModel.insertBookingRooms(client, booking.id, roomAssignments);

    if (data.payment_slip_upload) {
      paymentSlipUrl = await savePaymentSlip(
        data.payment_slip_upload,
        data.payment_slip_file_name,
      );
      await bookingModel.setPaymentSlip(booking.id, paymentSlipUrl, client);
    }

    await client.query("COMMIT");

    const fullBooking = await bookingModel.findById(booking.id);

    return fullBooking;
  } catch (err) {
    await client.query("ROLLBACK");
    if (paymentSlipUrl) {
      await deletePaymentSlipByUrl(paymentSlipUrl);
    }
    throw err;
  } finally {
    client.release();
  }
};

export const submitPaymentSlip = async (id, data, user) => {
  await expireStalePendingBookings();
  validatePaymentSlipInput(data);

  const booking = await bookingModel.findById(id);

  if (!booking) {
    throw new AppError("ไม่พบหมายเลขการจอง", 404);
  }

  assertBookingAccess(booking, user);
  assertBookingAcceptsPaymentSlip(booking);

  const client = await pool.connect();
  let nextPaymentSlipUrl = null;

  try {
    await client.query("BEGIN");

    nextPaymentSlipUrl = await savePaymentSlip(
      data.payment_slip_upload,
      data.payment_slip_file_name,
    );

    await bookingModel.setPaymentSlip(booking.id, nextPaymentSlipUrl, client);

    await client.query("COMMIT");

    if (booking.payment_slip_url) {
      await deletePaymentSlipByUrl(booking.payment_slip_url);
    }

    return await bookingModel.findById(booking.id);
  } catch (error) {
    await client.query("ROLLBACK");
    if (nextPaymentSlipUrl) {
      await deletePaymentSlipByUrl(nextPaymentSlipUrl);
    }
    throw error;
  } finally {
    client.release();
  }
};

export const submitPaymentSlipByLookup = async (data) => {
  await expireStalePendingBookings();
  validateBookingLookupInput(data);
  validatePaymentSlipInput(data);

  const booking = await bookingModel.findByCodeAndContact(
    data.booking_code,
    data.guest_email?.trim() || null,
    data.guest_phone?.trim() || null,
  );

  if (!booking) {
    throw new AppError("ไม่พบรายการจองที่ตรงกับข้อมูลที่กรอก", 404);
  }

  assertBookingAcceptsPaymentSlip(booking);

  const client = await pool.connect();
  let nextPaymentSlipUrl = null;

  try {
    await client.query("BEGIN");

    nextPaymentSlipUrl = await savePaymentSlip(
      data.payment_slip_upload,
      data.payment_slip_file_name,
    );

    await bookingModel.setPaymentSlip(booking.id, nextPaymentSlipUrl, client);

    await client.query("COMMIT");

    if (booking.payment_slip_url) {
      await deletePaymentSlipByUrl(booking.payment_slip_url);
    }

    return await bookingModel.findById(booking.id);
  } catch (error) {
    await client.query("ROLLBACK");
    if (nextPaymentSlipUrl) {
      await deletePaymentSlipByUrl(nextPaymentSlipUrl);
    }
    throw error;
  } finally {
    client.release();
  }
};

export const updateBookingRooms = async (id, data) => {
  await expireStalePendingBookings();
  const nextRoomId = Number(data.room_id);

  if (!Number.isInteger(nextRoomId) || nextRoomId <= 0) {
    throw new AppError("ห้องพักที่เลือกไม่ถูกต้อง", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingRoom = await bookingModel.findBookingRoomById(id, client);

    if (!bookingRoom) {
      throw new AppError("ไม่พบข้อมูลห้องในรายการจอง", 404);
    }

    if (["completed", "cancelled"].includes(bookingRoom.booking_status)) {
      throw new AppError("ไม่สามารถเปลี่ยนห้องให้รายการจองที่สิ้นสุดหรือถูกยกเลิกแล้วได้", 400);
    }

    const assignableRoom = await bookingModel.findAssignableRoomForBookingRoom(client, {
      roomId: nextRoomId,
      requiredRoomTypeId: bookingRoom.room_type_id,
      checkIn: bookingRoom.check_in,
      checkOut: bookingRoom.check_out,
      excludeBookingRoomId: bookingRoom.id,
    });

    if (!assignableRoom) {
      throw new AppError("ห้องที่เลือกไม่ว่างในช่วงวันดังกล่าว หรือไม่ตรงกับประเภทห้องที่จอง", 400);
    }

    const updatedBookingRoom = await bookingModel.updateBookingRooms(
      id,
      {
        booking_id: bookingRoom.booking_id,
        room_id: nextRoomId,
        price: bookingRoom.price_snapshot,
        night: bookingRoom.num_nights,
      },
      client,
    );

    await client.query("COMMIT");

    if (!updatedBookingRoom) {
      throw new AppError("ไม่พบข้อมูลห้องในรายการจอง", 404);
    }

    return updatedBookingRoom;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateGuestInfo = async (id, data, user) => {
  await expireStalePendingBookings();
  const booking = await bookingModel.findById(id);

  if (!booking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  assertBookingAccess(booking, user);
  validateGuestContactInfo(data);
  const updatedGuestInfo = await bookingModel.updateGuestInfo(id, data);

  if (!updatedGuestInfo) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  return updatedGuestInfo;
};

export const cancelBooking = async (id, data, user) => {
  await expireStalePendingBookings();
  const booking = await bookingModel.findById(id);

  if (!booking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  assertBookingAccess(booking, user);
  const cancelledBooking = await bookingModel.cancelBooking(
    id,
    data?.cancellation_reason ?? null,
    user?.id ?? null,
  );

  if (!cancelledBooking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  return cancelledBooking;
};

export const cancelBookingByLookup = async (data) => {
  await expireStalePendingBookings();
  validateBookingLookupInput(data);

  const booking = await bookingModel.findByCodeAndContact(
    data.booking_code,
    data.guest_email?.trim() || null,
    data.guest_phone?.trim() || null,
  );

  if (!booking) {
    throw new AppError("ไม่พบรายการจองที่ตรงกับข้อมูลที่กรอก", 404);
  }

  const cancelledBooking = await bookingModel.cancelBooking(
    booking.id,
    data?.cancellation_reason ?? null,
    null,
  );

  if (!cancelledBooking) {
    throw new AppError("ไม่สามารถยกเลิกรายการจองนี้ได้", 400);
  }

  return await bookingModel.findById(booking.id);
};

export const checkIn = async (id) => {
  await expireStalePendingBookings();
  const checkedInBooking = await bookingModel.checkIn(id);

  if (!checkedInBooking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  return checkedInBooking;
};

export const checkOut = async (id) => {
  await expireStalePendingBookings();
  const checkedOutBooking = await bookingModel.checkOut(id);

  if (!checkedOutBooking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  return checkedOutBooking;
};

export const confirmPayment = async (id, user) => {
  await expireStalePendingBookings();
  const paidBooking = await bookingModel.confirmPayment(id, user?.id ?? null);

  if (!paidBooking) {
    throw new AppError("ไม่พบรายการจองนี้", 404);
  }

  const fullBooking = await bookingModel.findById(id);
  await sendBookingStatusEmail(fullBooking, "payment_confirmed");
  return fullBooking;
};

