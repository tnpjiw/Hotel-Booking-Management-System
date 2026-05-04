import pool from "./db.js";

export const ensureBookingAuditColumns = async () => {
  await pool.query(`
    ALTER TABLE bookings
      ADD COLUMN IF NOT EXISTS payment_confirmed_by INT,
      ADD COLUMN IF NOT EXISTS payment_confirmed_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS cancelled_by INT
  `);

  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_bookings_payment_confirmed_by'
      ) THEN
        ALTER TABLE bookings
          ADD CONSTRAINT fk_bookings_payment_confirmed_by
          FOREIGN KEY (payment_confirmed_by)
          REFERENCES users(id)
          ON DELETE SET NULL;
      END IF;

      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_bookings_cancelled_by'
      ) THEN
        ALTER TABLE bookings
          ADD CONSTRAINT fk_bookings_cancelled_by
          FOREIGN KEY (cancelled_by)
          REFERENCES users(id)
          ON DELETE SET NULL;
      END IF;
    END $$;
  `);
};
