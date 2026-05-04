import express from 'express';
import * as roomTypeController from '../controllers/room-type.controller.js'
import { authMiddleware } from './../middleware/auth.middleware.js';
import { requireRole } from './../middleware/role.middleware.js';

const router = express.Router()

router.get("/",roomTypeController.getRoomTypes)
router.get("/:id",roomTypeController.getRoomTypeById)
router.post("/",authMiddleware,requireRole("admin"),roomTypeController.createRoomType)
router.put("/:id",authMiddleware,requireRole("admin"),roomTypeController.updateRoomType)
router.delete("/:id",authMiddleware,requireRole("admin"),roomTypeController.softDeleteRoomType)

export default router