import pool from "../config/db.js";

const PUBLIC_USER_COLUMNS = `
  id,
  full_name,
  email,
  phone,
  role,
  is_active,
  created_at,
  deleted_at
`;

export const findAll = async () => {
  const result = await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users`);
  return result.rows;
};

export const findById = async (id) => {
  const result = await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0];
};

export const createUser = async (data) => {
  const { full_name, email, phone, password_hash, role } = data;
  const result = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [full_name, email, phone, password_hash, role],
  );
  return result.rows[0];
};

export const updateUser = async (id, data) => {
  const { full_name, email, phone, password_hash, role, is_active } = data;
  const result = await pool.query(
    `UPDATE users
     SET
        full_name = COALESCE($1, full_name),
        email = COALESCE($2, email),
        phone = COALESCE($3, phone),
        password_hash = COALESCE($4, password_hash),
        role = COALESCE($5, role),
        is_active = COALESCE($6, is_active),
        deleted_at = CASE
          WHEN $6 IS TRUE THEN NULL
          WHEN $6 IS FALSE THEN COALESCE(deleted_at, NOW())
          ELSE deleted_at
        END
      WHERE id = $7
      RETURNING ${PUBLIC_USER_COLUMNS}`,
    [full_name, email, phone, password_hash, role, is_active, id],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};

export const softDeleteUser = async (id) => {
  const result = await pool.query(
    `UPDATE users
     SET is_active = false, deleted_at = COALESCE(deleted_at, NOW())
     WHERE id = $1
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [id],
  );

  if (result.rowCount === 0) {
    return null;
  }

  return result.rows[0];
};
