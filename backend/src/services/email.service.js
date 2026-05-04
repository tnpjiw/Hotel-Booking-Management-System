const HOTEL_NAME = process.env.HOTEL_NAME || "Sichon Cabana";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

let transporterPromise = null;

const getMissingSmtpConfigKeys = () =>
  ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"].filter(
    (key) => !process.env[key],
  );

const hasSmtpConfig = () => getMissingSmtpConfigKeys().length === 0;

const createTransporter = async () => {
  if (!hasSmtpConfig()) {
    return null;
  }

  try {
    const nodemailer = await import("nodemailer");

    return nodemailer.default.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } catch (error) {
    console.warn("[email] Failed to load nodemailer", error?.message || error);
    return null;
  }
};

const getTransporter = async () => {
  if (!transporterPromise) {
    transporterPromise = createTransporter();
  }

  return transporterPromise;
};

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatCurrency = (value) => `฿${Number(value || 0).toLocaleString("th-TH")}`;

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const bookingStatusLabel = (status) => {
  switch (status) {
    case "checked_in":
      return "เช็คอินแล้ว";
    case "completed":
      return "เข้าพักเสร็จสิ้น";
    case "cancelled":
      return "ยกเลิกแล้ว";
    default:
      return "รอดำเนินการ";
  }
};

const formatRoomQuantity = (value) => {
  const quantity = Number(value || 0);
  return quantity > 0 ? `${quantity} ห้อง` : "-";
};

const buildMessage = (booking, eventType) => {
  switch (eventType) {
    case "booking_created":
      return {
        subject: `[${HOTEL_NAME}] ได้รับรายการจองแล้ว (${booking.booking_code})`,
        heading: "ระบบได้รับรายการจองของคุณแล้ว",
        body: booking.payment_slip_url
          ? "ระบบได้รับรายละเอียดการจองและสลิปการชำระเงินของคุณเรียบร้อยแล้ว ขณะนี้เจ้าหน้าที่กำลังตรวจสอบการชำระเงิน"
          : "ระบบได้รับรายละเอียดการจองของคุณเรียบร้อยแล้ว กรุณาแนบสลิปการชำระเงินเพื่อให้เจ้าหน้าที่ตรวจสอบต่อ",
      };
    case "payment_confirmed":
      return {
        subject: `[${HOTEL_NAME}] ยืนยันการจองสำเร็จ (${booking.booking_code})`,
        heading: "ยืนยันการจองสำเร็จ",
        body: "เจ้าหน้าที่ได้ยืนยันการชำระเงินของคุณเรียบร้อยแล้ว รายการจองนี้พร้อมสำหรับการเช็คอินตามวันที่จองไว้",
      };
    case "booking_cancelled":
      return {
        subject: `[${HOTEL_NAME}] ยกเลิกรายการจองแล้ว (${booking.booking_code})`,
        heading: "ยกเลิกรายการจองแล้ว",
        body: booking.cancellation_reason
          ? `รายการจองนี้ถูกยกเลิกแล้ว เหตุผล: ${escapeHtml(booking.cancellation_reason)}`
          : "รายการจองนี้ถูกยกเลิกเรียบร้อยแล้ว",
      };
    case "booking_checked_in":
      return {
        subject: `[${HOTEL_NAME}] เช็คอินสำเร็จ (${booking.booking_code})`,
        heading: "เช็คอินสำเร็จ",
        body: `สถานะรายการจองของคุณถูกอัปเดตเป็น ${bookingStatusLabel(booking.status)} แล้ว`,
      };
    case "booking_completed":
      return {
        subject: `[${HOTEL_NAME}] เข้าพักเสร็จสิ้น (${booking.booking_code})`,
        heading: "เข้าพักเสร็จสิ้น",
        body: "ขอบคุณที่เข้าพักกับเรา หวังว่าจะได้ต้อนรับคุณอีกครั้งในโอกาสถัดไป",
      };
    case "booking_expired":
      return {
        subject: `[${HOTEL_NAME}] รายการจองหมดอายุ (${booking.booking_code})`,
        heading: "รายการจองหมดอายุ",
        body: booking.cancellation_reason
          ? `ระบบยกเลิกรายการจองนี้ให้อัตโนมัติ เหตุผล: ${escapeHtml(booking.cancellation_reason)}`
          : "ระบบยกเลิกรายการจองนี้ให้อัตโนมัติ เนื่องจากเกินเวลาที่กำหนดสำหรับการชำระเงิน",
      };
    default:
      return {
        subject: `[${HOTEL_NAME}] อัปเดตสถานะการจอง (${booking.booking_code})`,
        heading: "อัปเดตสถานะการจอง",
        body: `สถานะล่าสุดของรายการจองนี้คือ ${bookingStatusLabel(booking.status)}`,
      };
  }
};

const buildMessageSummary = (booking) => `
  <p style="margin:0 0 12px;">รหัสการจอง: <strong>${escapeHtml(booking.booking_code)}</strong></p>
  <p style="margin:0 0 8px;">ชื่อผู้จอง: ${escapeHtml(booking.guest_name || "-")}</p>
  <p style="margin:0 0 8px;">ประเภทห้องพัก: ${escapeHtml(booking.room_type_name || "-")}</p>
  <p style="margin:0 0 8px;">จำนวนห้องพัก: ${escapeHtml(formatRoomQuantity(booking.room_quantity))}</p>
  <p style="margin:0 0 8px;">วันเช็คอิน: ${escapeHtml(formatDate(booking.check_in))}</p>
  <p style="margin:0 0 8px;">วันเช็คเอาท์: ${escapeHtml(formatDate(booking.check_out))}</p>
  <p style="margin:0;">ยอดรวม: ${escapeHtml(formatCurrency(booking.total_price))}</p>
`;

const buildTrackingUrl = (booking) => {
  const params = new URLSearchParams({
    bookingCode: booking.booking_code || "",
  });

  if (booking.guest_email) {
    params.set("guestEmail", booking.guest_email);
  }

  return `${FRONTEND_URL}/booking-tracking?${params.toString()}`;
};

const buildHtml = (booking, eventType) => {
  const message = buildMessage(booking, eventType);
  const trackingUrl = buildTrackingUrl(booking);

  return `
    <div style="background:#f6f2eb;padding:32px 16px;font-family:Arial,sans-serif;color:#3b2a14;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #eee4d3;">
        <div style="background:#3b2a14;padding:24px 28px;color:#ffffff;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.8;">${escapeHtml(HOTEL_NAME)}</p>
          <h1 style="margin:0;font-size:24px;line-height:1.3;">${escapeHtml(message.heading)}</h1>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 16px;">เรียน คุณ${escapeHtml(booking.guest_name || "ลูกค้า")},</p>
          <p style="margin:0 0 18px;line-height:1.7;">${message.body}</p>
          <div style="border:1px solid #eee4d3;border-radius:14px;padding:18px 20px;background:#fcfaf6;line-height:1.7;">
            ${buildMessageSummary(booking)}
          </div>
          <p style="margin:18px 0 0;line-height:1.7;">
            คุณสามารถติดตามรายการจองได้ที่
            <a href="${trackingUrl}" style="color:#9b7b38;text-decoration:none;font-weight:bold;">หน้าติดตามการจอง</a>
          </p>
          <p style="margin:12px 0 0;line-height:1.7;color:#6b5b45;">
            หากระบบให้ยืนยันข้อมูลเพิ่มเติม กรุณาใช้อีเมลเดียวกับที่ใช้ตอนจองรายการนี้
          </p>
        </div>
      </div>
    </div>
  `;
};

export const sendBookingStatusEmail = async (booking, eventType) => {
  if (!booking?.guest_email) {
    return false;
  }

  if (!hasSmtpConfig()) {
    console.info(
      `[email] Skip sending email because SMTP is not configured yet. Missing: ${getMissingSmtpConfigKeys().join(", ")}`,
    );
    return false;
  }

  const transporter = await getTransporter();

  if (!transporter) {
    console.warn("[email] Skip sending email because the mail transporter is unavailable");
    return false;
  }

  const message = buildMessage(booking, eventType);

  try {
    const trackingUrl = buildTrackingUrl(booking);

    await transporter.sendMail({
      from: process.env.SMTP_FROM_EMAIL
        ? `${process.env.SMTP_FROM_NAME || HOTEL_NAME} <${process.env.SMTP_FROM_EMAIL}>`
        : `${HOTEL_NAME} <${process.env.SMTP_USER}>`,
      to: booking.guest_email,
      subject: message.subject,
      html: buildHtml(booking, eventType),
      text: [
        `${message.heading}`,
        "",
        `${message.body}`,
        "",
        `รหัสการจอง: ${booking.booking_code}`,
        `ประเภทห้องพัก: ${booking.room_type_name || "-"}`,
        `จำนวนห้องพัก: ${formatRoomQuantity(booking.room_quantity)}`,
        `วันเช็คอิน: ${formatDate(booking.check_in)}`,
        `วันเช็คเอาท์: ${formatDate(booking.check_out)}`,
        `ยอดรวม: ${formatCurrency(booking.total_price)}`,
        `ติดตามการจอง: ${trackingUrl}`,
        `ยืนยันด้วยอีเมล: ${booking.guest_email}`,
      ].join("\n"),
    });

    return true;
  } catch (error) {
    console.warn("[email] Failed to send email", error?.message || error);
    return false;
  }
};
