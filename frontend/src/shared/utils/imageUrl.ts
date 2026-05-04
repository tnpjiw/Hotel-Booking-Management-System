import { api } from "../services/axios";

const apiBaseUrl = String(api.defaults.baseURL || "");
const backendOrigin = apiBaseUrl.replace(/\/api\/?$/, "");

export const resolveImageUrl = (imageUrl?: string | null) => {
  if (!imageUrl) {
    return "/logo.png";
  }

  if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:")) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/uploads/")) {
    return `${backendOrigin}${imageUrl}`;
  }

  return imageUrl;
};

export const resolvePaymentSlipUrl = (bookingId?: number | null, imageUrl?: string | null) => {
  if (!bookingId || !imageUrl) {
    return "";
  }

  if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:")) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/uploads/payment-slips/")) {
    return `${backendOrigin}/api/bookings/${bookingId}/payment-slip`;
  }

  return resolveImageUrl(imageUrl);
};

