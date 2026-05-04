import AppError from "../utils/AppError.js";

const toPositiveInteger = (value, fallback) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const createRateLimit = ({
  windowMs = 15 * 60 * 1000,
  max = 10,
  message = "มีการส่งคำขอมากเกินไป กรุณาลองใหม่ภายหลัง",
} = {}) => {
  const hitStore = new Map();

  const cleanupExpiredEntries = () => {
    const now = Date.now();

    for (const [key, entry] of hitStore.entries()) {
      if (entry.resetAt <= now) {
        hitStore.delete(key);
      }
    }
  };

  const cleanupTimer = setInterval(cleanupExpiredEntries, windowMs);
  cleanupTimer.unref?.();

  return (req, res, next) => {
    const now = Date.now();
    const key = `${req.ip}:${req.method}:${req.baseUrl}${req.path}`;
    const currentEntry = hitStore.get(key);

    if (!currentEntry || currentEntry.resetAt <= now) {
      hitStore.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      return next();
    }

    currentEntry.count += 1;

    if (currentEntry.count > max) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((currentEntry.resetAt - now) / 1000),
      );

      res.set("Retry-After", String(retryAfterSeconds));
      return next(new AppError(message, 429));
    }

    return next();
  };
};

export const loginRateLimit = createRateLimit({
  windowMs: toPositiveInteger(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  max: toPositiveInteger(process.env.LOGIN_RATE_LIMIT_MAX, 20),
  message: "พยายามเข้าสู่ระบบบ่อยเกินไป กรุณาลองใหม่ภายหลัง",
});

export const registerRateLimit = createRateLimit({
  windowMs: toPositiveInteger(
    process.env.REGISTER_RATE_LIMIT_WINDOW_MS,
    30 * 60 * 1000,
  ),
  max: toPositiveInteger(process.env.REGISTER_RATE_LIMIT_MAX, 10),
  message: "มีการสมัครสมาชิกบ่อยเกินไป กรุณาลองใหม่ภายหลัง",
});

export const bookingLookupRateLimit = createRateLimit({
  windowMs: toPositiveInteger(
    process.env.BOOKING_LOOKUP_RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000,
  ),
  max: toPositiveInteger(process.env.BOOKING_LOOKUP_RATE_LIMIT_MAX, 30),
  message: "ค้นหารายการจองบ่อยเกินไป กรุณาลองใหม่ภายหลัง",
});

export const bookingLookupCancelRateLimit = createRateLimit({
  windowMs: toPositiveInteger(
    process.env.BOOKING_LOOKUP_CANCEL_RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000,
  ),
  max: toPositiveInteger(process.env.BOOKING_LOOKUP_CANCEL_RATE_LIMIT_MAX, 15),
  message: "มีการยกเลิกรายการจองบ่อยเกินไป กรุณาลองใหม่ภายหลัง",
});
