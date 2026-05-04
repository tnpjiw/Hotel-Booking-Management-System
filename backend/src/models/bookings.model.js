import pool from "../config/db.js";

const BOOKING_SELECT = `
  SELECT
    b.*,
    COALESCE(
      STRING_AGG(DISTINCT rt.name, ', ') FILTER (WHERE rt.name IS NOT NULL),
      NULL
    ) AS room_type_name,
    COUNT(br.id) FILTER (WHERE br.id IS NOT NULL) AS room_quantity,
    MAX(payment_admin.full_name) AS payment_confirmed_by_name,
    MAX(cancelled_admin.full_name) AS cancelled_by_name,
    COALESCE(
      json_agg(
        json_build_object(
          'id', br.id,
          'room_id', br.room_id,
          'room_number', r.room_number,
          'room_type_id', r.room_type_id,
          'room_type_name', rt.name,
          'price', br.price_snapshot,
          'nights', br.num_nights
        )
        ORDER BY br.id
      ) FILTER (WHERE br.id IS NOT NULL),
      '[]'
    ) AS booking_rooms
  FROM bookings b
  LEFT JOIN booking_rooms br ON b.id = br.booking_id
  LEFT JOIN rooms r ON br.room_id = r.id
  LEFT JOIN room_types rt ON r.room_type_id = rt.id
  LEFT JOIN users payment_admin ON b.payment_confirmed_by = payment_admin.id
  LEFT JOIN users cancelled_admin ON b.cancelled_by = cancelled_admin.id
`;

export const findAll = async () => {
  const result = await pool.query(`
    ${BOOKING_SELECT}
    GROUP BY b.id
    ORDER BY b.id DESC
  `);

  return result.rows;
};

export const findById = async (id) => {
  const result = await pool.query(
    `
    ${BOOKING_SELECT}
    WHERE b.id = $1
    GROUP BY b.id
  `,
    [id],
  );

  return result.rows[0];
};

export const findByUserIdentity = async (userId, email = null, phone = null) => {
  const result = await pool.query(
    `
    ${BOOKING_SELECT}
    WHERE
      b.users_id = $1
      OR (LOWER(b.guest_email) = LOWER($2) AND $2 IS NOT NULL)
      OR (b.guest_phone = $3 AND $3 IS NOT NULL)
    GROUP BY b.id
    ORDER BY b.created_at DESC, b.id DESC
  `,
    [userId, email, phone],
  );

  return result.rows;
};

export const findByUserId = async (userId) => {
  const result = await pool.query(
    `
    ${BOOKING_SELECT}
    WHERE b.users_id = $1
    GROUP BY b.id
    ORDER BY b.created_at DESC, b.id DESC
  `,
    [userId],
  );

  return result.rows;
};

export const createBooking = async (client, data) => {
  const {
    booking_code,
    users_id,
    guest_name,
    guest_email,
    guest_phone,
    check_in,
    check_out,
    total_price,
  } = data;

  const result = await client.query(
    `INSERT INTO bookings
     (booking_code, users_id, guest_name, guest_email, guest_phone,
      check_in, check_out, total_price)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [
      booking_code,
      users_id,
      guest_name,
      guest_email,
      guest_phone,
      check_in,
      check_out,
      total_price,
    ],
  );

  return result.rows[0];
};

export const insertBookingRooms = async (client, bookingId, roomAssignments) => {
  for (const roomAssignment of roomAssignments) {
    await client.query(
      "INSERT INTO booking_rooms (booking_id, room_id, price_snapshot, num_nights) VALUES ($1, $2, $3, $4)",
      [
        bookingId,
        roomAssignment.room_id,
        roomAssignment.price_snapshot,
        roomAssignment.num_nights,
      ],
    );
  }
};

export const setPaymentSlip = async (bookingId, paymentSlipUrl, client = pool) => {
  const result = await client.query(
    `UPDATE bookings
     SET
       payment_slip_url = $1,
       payment_submitted_at = NOW(),
       payment_status = 'pending'
     WHERE id = $2
     RETURNING *`,
    [paymentSlipUrl, bookingId],
  );

  return result.rows[0];
};

export const findBookingRoomById = async (id, client = pool) => {
  const result = await client.query(
    `
    SELECT
      br.*,
      b.check_in,
      b.check_out,
      b.status AS booking_status,
      b.payment_status,
      r.room_type_id,
      r.status AS room_status,
      r.is_active AS room_is_active
    FROM booking_rooms br
    JOIN bookings b ON b.id = br.booking_id
    JOIN rooms r ON r.id = br.room_id
    WHERE br.id = $1
  `,
    [id],
  );

  return result.rows[0];
};

export const findAssignableRoomForBookingRoom = async (
  client,
  { roomId, requiredRoomTypeId, checkIn, checkOut, excludeBookingRoomId },
) => {
  const result = await client.query(
    `
    SELECT r.id, r.room_number, r.room_type_id, r.status, r.is_active
    FROM rooms r
    WHERE r.id = $1
      AND r.room_type_id = $2
      AND r.is_active = true
      AND r.status = 'available'
      AND NOT EXISTS (
        SELECT 1
        FROM booking_rooms br
        JOIN bookings b ON b.id = br.booking_id
        WHERE br.room_id = r.id
          AND br.id <> $5
          AND b.status IN ('booked', 'checked_in')
          AND b.check_in < $4
          AND b.check_out > $3
      )
    FOR UPDATE
  `,
    [roomId, requiredRoomTypeId, checkIn, checkOut, excludeBookingRoomId],
  );

  return result.rows[0];
};

export const findByCodeAndContact = async (
  bookingCode,
  guestEmail = null,
  guestPhone = null,
) => {
  const result = await pool.query(
    `
    ${BOOKING_SELECT}
    WHERE UPPER(b.booking_code) = UPPER($1)
      AND (
        (LOWER(b.guest_email) = LOWER($2) AND $2 IS NOT NULL)
        OR
        (b.guest_phone = $3 AND $3 IS NOT NULL)
      )
    GROUP BY b.id
    `,
    [bookingCode, guestEmail, guestPhone],
  );

  return result.rows[0];
};

export const expireStalePendingBookings = async (minutes) => {
  const result = await pool.query(
    `UPDATE bookings
     SET
       status = 'cancelled',
       cancelled_at = NOW(),
       cancellation_reason = COALESCE(cancellation_reason, 'หมดเวลาชำระเงิน')
     WHERE status = 'booked'
       AND payment_status = 'pending'
       AND payment_slip_url IS NULL
       AND created_at <= NOW() - ($1::text || ' minutes')::interval
     RETURNING
       id,
       booking_code,
       guest_name,
       guest_email,
       guest_phone,
       check_in,
       check_out,
       total_price,
       payment_status,
       status,
       cancelled_at,
       cancellation_reason,
       created_at,
       payment_slip_url,
       payment_submitted_at`,
    [minutes],
  );

  return result.rows;
};

export const updateBookingRooms = async (id, data, client = pool) => {
  const { booking_id, room_id, price, night } = data;
  const result = await client.query(
    `
    UPDATE booking_rooms
    SET
      booking_id = COALESCE($1, booking_id),
      room_id = COALESCE($2, room_id),
      price_snapshot = COALESCE($3, price_snapshot),
      num_nights = COALESCE($4, num_nights)
    WHERE id = $5
    RETURNING *`,
    [booking_id, room_id, price, night, id],
  );

  return result.rows[0];
};

export const updateGuestInfo = async (id, data) => {
  const { guest_name, guest_email, guest_phone } = data;

  const result = await pool.query(
    `
    UPDATE bookings
    SET
      guest_name = COALESCE($1, guest_name),
      guest_email = COALESCE($2, guest_email),
      guest_phone = COALESCE($3, guest_phone)
    WHERE id = $4
      AND status NOT IN ('completed', 'cancelled')
    RETURNING *`,
    [guest_name, guest_email, guest_phone, id],
  );

  return result.rows[0];
};

export const cancelBooking = async (id, reason = null, cancelledBy = null) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      status = 'cancelled',
      cancelled_at = NOW(),
      cancellation_reason = COALESCE($1, cancellation_reason),
      cancelled_by = COALESCE($2, cancelled_by)
    WHERE id = $3
      AND status NOT IN ('completed', 'cancelled')
    RETURNING *`,
    [reason, cancelledBy, id],
  );

  return result.rows[0];
};

export const checkIn = async (id) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      status = 'checked_in',
      checked_in_at = NOW()
    WHERE id = $1
      AND status = 'booked'
      AND payment_status = 'paid'
    RETURNING *`,
    [id],
  );

  return result.rows[0];
};

export const checkOut = async (id) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      status = 'completed',
      checked_out_at = NOW()
    WHERE id = $1
      AND status = 'checked_in'
    RETURNING *`,
    [id],
  );

  return result.rows[0];
};

export const confirmPayment = async (id, confirmedBy = null) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      payment_status = 'paid',
      payment_confirmed_at = NOW(),
      payment_confirmed_by = COALESCE($2, payment_confirmed_by)
    WHERE id = $1
      AND payment_status = 'pending'
      AND status = 'booked'
    RETURNING *`,
    [id, confirmedBy],
  );

  return result.rows[0];
};
