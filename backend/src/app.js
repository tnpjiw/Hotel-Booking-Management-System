import express from "express";
import cors from "cors";
import "dotenv/config";
import path from "path";
import errorHandler from "./middleware/error.middlewaer.js";
import roomTypesRoutes from "./routes/room-type.routes.js";
import roomsRoutes from "./routes/rooms.routes.js";
import bookingRoutes from "./routes/bookings.routes.js";
import usersRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import { uploadsRoot } from "./utils/room-type-image-storage.js";

const resolveAllowedOrigins = () => {
  const configuredOrigins = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "http://localhost:5173";

  return configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const app = express();
const allowedOrigins = resolveAllowedOrigins();

app.use(express.json({ limit: "25mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use("/uploads/room-types", express.static(path.resolve(uploadsRoot, "room-types")));

app.use("/api/room-types", roomTypesRoutes);
app.use("/api/rooms", roomsRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/users", usersRoutes);
app.use("/api", authRoutes);

app.use(errorHandler);

export default app;