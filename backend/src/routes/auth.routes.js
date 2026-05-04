import express from 'express';
import * as authController from "../controllers/auth.controller.js"
import { registerUser } from '../controllers/users.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { loginRateLimit, registerRateLimit } from "../middleware/rate-limit.middleware.js";

const router = express.Router()

router.post("/login", loginRateLimit, authController.login)
router.post("/register", registerRateLimit, registerUser) 
router.post("/logout", authController.logout);
router.get("/me", authMiddleware, authController.getMe);

export default router
