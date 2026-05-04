export const checkAvailableRoom = async (
  client,
  room_type_id,
  check_in,
  check_out,
  quantity
) => {
  const result = await client.query(
  `SELECT r.id, r.room_number, r.room_type_id
   FROM rooms r
   WHERE r.room_type_id = $1
     AND r.is_active = true
     AND r.status = 'available'
     AND NOT EXISTS (
       SELECT 1
       FROM booking_rooms br
       JOIN bookings b ON b.id = br.booking_id
       WHERE br.room_id = r.id
         AND b.status IN ('booked', 'checked_in')
         AND b.check_in < $3
         AND b.check_out > $2
     )
   LIMIT $4
   FOR UPDATE SKIP LOCKED`,
  [room_type_id, check_in, check_out, quantity]
);
  return result.rows;
};