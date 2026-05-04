import express from 'express'
import * as bookingController from "../controllers/bookings.controller.js"
import { authMiddleware, optionalAuthMiddleware } from './../middleware/auth.middleware.js';
import { requireRole } from './../middleware/role.middleware.js';
import {
  bookingLookupCancelRateLimit,
  bookingLookupRateLimit,
} from "../middleware/rate-limit.middleware.js";

const router = express.Router()

router.get("/",authMiddleware,requireRole("admin"),bookingController.getAllBookings)
router.get("/mine",authMiddleware,bookingController.getMyBookings)
router.post("/lookup",bookingLookupRateLimit,bookingController.lookupBooking)
router.put("/lookup/payment-slip",bookingLookupRateLimit,bookingController.submitPaymentSlipByLookup)
router.put("/lookup/cancel",bookingLookupCancelRateLimit,bookingController.cancelBookingByLookup)
router.get("/:id/payment-slip",authMiddleware,bookingController.getPaymentSlip)
router.get("/:id",authMiddleware,bookingController.getBookingById)
router.post("/",optionalAuthMiddleware,bookingController.createBookings)
router.put("/:id/payment-slip",authMiddleware,bookingController.submitPaymentSlip)
router.put("/:id/bookingrooms",authMiddleware,requireRole("admin"),bookingController.updateBookingRooms)
router.put("/:id/guest",authMiddleware,bookingController.updateGuestInfo)
router.put("/:id/cancel",authMiddleware,bookingController.cancelBooking)
router.put("/:id/checkin",authMiddleware,requireRole("admin"),bookingController.checkIn)
router.put("/:id/checkout",authMiddleware,requireRole("admin"),bookingController.checkOut)
router.put("/:id/payment",authMiddleware,requireRole("admin"),bookingController.confirmPayment)


export default router
