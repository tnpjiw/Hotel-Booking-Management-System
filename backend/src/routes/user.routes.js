import express from "express";
import * as usersController from "../controllers/users.controller.js";
import { authMiddleware } from "./../middleware/auth.middleware.js";
import { requireRole } from "./../middleware/role.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, requireRole("admin"), usersController.getAllUsers);
router.get("/:id", authMiddleware, requireRole("admin", "customer"), usersController.getUserById);
router.post("/", authMiddleware, requireRole("admin"), usersController.createUser);
router.put("/:id", authMiddleware, requireRole("admin", "customer"), usersController.updateUser);
router.delete("/:id", authMiddleware, requireRole("admin"), usersController.softDeleteUser);

export default router;
