import pool from "../config/db.js";

export const findByEmail = async (email) => {
    const result = await pool.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1) AND is_active = true", [email])
    return result.rows[0]
}

export const findById = async (id) => {
    const result = await pool.query(
        "SELECT id, full_name, email, phone, role, is_active FROM users WHERE id = $1 AND is_active = true",
        [id]
    )
    return result.rows[0]
}
