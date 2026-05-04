import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import AppError from "./AppError.js";
import { parseImageDataUrl } from "./image-upload-guard.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsRoot = path.resolve(__dirname, "../../uploads");
const paymentSlipUploadsDir = path.join(uploadsRoot, "payment-slips");
const MAX_PAYMENT_SLIP_BYTES = Number(process.env.MAX_PAYMENT_SLIP_BYTES || 5 * 1024 * 1024);

const ensureUploadDir = async () => {
  await mkdir(paymentSlipUploadsDir, { recursive: true });
};

const isPathInsideDirectory = (filePath, directoryPath) => {
  const relativePath = path.relative(directoryPath, filePath);
  return (
    relativePath === "" ||
    (!relativePath.startsWith("..") && !path.isAbsolute(relativePath))
  );
};

export const savePaymentSlip = async (uploadData, fileName = "payment-slip") => {
  await ensureUploadDir();

  const { buffer, extension } = parseImageDataUrl(uploadData, {
    fieldLabel: "สลิปการชำระเงิน",
    maxBytes: MAX_PAYMENT_SLIP_BYTES,
  });

  const normalizedBaseName = path
    .basename(fileName, path.extname(fileName))
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "payment-slip";

  const nextFileName = `${normalizedBaseName}-${randomUUID()}${extension}`;
  const filePath = path.join(paymentSlipUploadsDir, nextFileName);

  await writeFile(filePath, buffer);
  return `/uploads/payment-slips/${nextFileName}`;
};

export const isManagedPaymentSlipUrl = (imageUrl = "") =>
  typeof imageUrl === "string" && imageUrl.startsWith("/uploads/payment-slips/");

export const resolveManagedPaymentSlipPath = (imageUrl) => {
  if (!isManagedPaymentSlipUrl(imageUrl)) {
    throw new AppError("ไม่พบไฟล์สลิปที่ระบบจัดการ", 404);
  }

  const relativePath = imageUrl.replace("/uploads/", "");
  const filePath = path.resolve(uploadsRoot, relativePath);

  if (!isPathInsideDirectory(filePath, paymentSlipUploadsDir)) {
    throw new AppError("ไม่พบไฟล์สลิปที่ระบบจัดการ", 404);
  }

  return filePath;
};

export const deletePaymentSlipByUrl = async (imageUrl) => {
  if (!isManagedPaymentSlipUrl(imageUrl)) {
    return;
  }

  const filePath = resolveManagedPaymentSlipPath(imageUrl);

  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};
