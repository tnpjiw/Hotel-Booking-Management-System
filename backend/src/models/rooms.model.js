import pool from "../config/db.js";

export const findAll = async () => {
  const result = await pool.query("SELECT * FROM rooms");
  return result.rows;
};

export const findById = async (id) => {
  const result = await pool.query("SELECT * FROM rooms WHERE id = $1", [id]);
  return result.rows[0];
};

export const createRoom = async (data) => {
  const { room_number, room_type_id, status, is_active } = data;
  const result = await pool.query(
    "INSERT INTO rooms (room_number, room_type_id, status, is_active) VALUES ($1, $2, COALESCE($3, 'available'), COALESCE($4, true)) RETURNING *",
    [room_number, room_type_id, status, is_active],
  );
  return result.rows[0];
};

export const updateRoom = async (id, data) => {
  const { room_number, room_type_id, status, is_active } = data;
  const result = await pool.query(
    `UPDATE rooms
       SET
        room_number = COALESCE($1, room_number),
        room_type_id = COALESCE($2, room_type_id),
        status = COALESCE($3, status),
        is_active = COALESCE($4, is_active)
        WHERE id = $5
        RETURNING *`,
    [room_number, room_type_id, status, is_active, id],
  );

  return result.rows[0];
};

export const softDeleteRoom = async (id) => {
  const result = await pool.query("UPDATE rooms SET is_active = false WHERE id = $1 RETURNING *", [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return result.rows[0];
};