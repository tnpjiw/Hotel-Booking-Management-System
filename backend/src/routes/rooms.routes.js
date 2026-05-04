import express from "express"
import * as roomsController from "../controllers/rooms.controller.js"
import { authMiddleware } from './../middleware/auth.middleware.js';
import { requireRole } from './../middleware/role.middleware.js';

const router = express.Router()

router.get("/",authMiddleware,requireRole("admin"),roomsController.getRooms)
router.get("/:id",authMiddleware,requireRole("admin"),roomsController.getRoomById)
router.post("/",authMiddleware,requireRole("admin"),roomsController.createRoom)
router.put("/:id",authMiddleware,requireRole("admin"),roomsController.updateRoom)
router.delete("/:id",authMiddleware,requireRole("admin"),roomsController.softDeleteRoom)

export default router