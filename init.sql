CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),

    password_hash VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'customer'
        CHECK (role IN ('admin', 'customer')),

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE UNIQUE INDEX unique_email
ON users (LOWER(email));

CREATE TABLE room_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    price NUMERIC(10,2) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE room_type_images (
    id SERIAL PRIMARY KEY,
    room_type_id INTEGER NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- occupied is determined via booking, not stored
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    room_type_id INT NOT NULL,

    status VARCHAR(20) DEFAULT 'available'
        CHECK (status IN ('available', 'maintenance')),

    is_active BOOLEAN DEFAULT true,

    CONSTRAINT fk_room_type
        FOREIGN KEY (room_type_id)
        REFERENCES room_types(id)
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    booking_code VARCHAR(50) UNIQUE NOT NULL,

    users_id INT REFERENCES users(id) ON DELETE SET NULL,

    guest_name VARCHAR(100) NOT NULL,
    guest_email VARCHAR(100) NOT NULL,
    guest_phone VARCHAR(20),

    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    CHECK (check_out > check_in),

    total_price NUMERIC(10,2) NOT NULL,

    payment_status VARCHAR(20) DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    payment_slip_url TEXT,
    payment_submitted_at TIMESTAMP,
    payment_confirmed_by INT REFERENCES users(id) ON DELETE SET NULL,
    payment_confirmed_at TIMESTAMP,

    status VARCHAR(20) DEFAULT 'booked'
        CHECK (status IN ('booked', 'checked_in', 'completed', 'cancelled')),

    checked_in_at TIMESTAMP,
    checked_out_at TIMESTAMP,

    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    cancelled_by INT REFERENCES users(id) ON DELETE SET NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE booking_rooms (
    id SERIAL PRIMARY KEY,

    booking_id INT NOT NULL,
    room_id INT NOT NULL,

    price_snapshot NUMERIC(10,2) NOT NULL,
    num_nights INT NOT NULL
        CHECK (num_nights > 0),

    subtotal NUMERIC(10,2)
        GENERATED ALWAYS AS (price_snapshot * num_nights) STORED,

    CONSTRAINT fk_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_room
        FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_room_booking UNIQUE (booking_id, room_id)
);

CREATE INDEX idx_bookings_dates
ON bookings (check_in, check_out);

CREATE INDEX idx_booking_rooms_room
ON booking_rooms (room_id);

CREATE INDEX idx_booking_rooms_booking
ON booking_rooms (booking_id);

CREATE INDEX idx_rooms_type
ON rooms (room_type_id);

CREATE INDEX idx_room_types_active
ON room_types (is_active);

CREATE INDEX idx_rooms_active
ON rooms (is_active);

CREATE INDEX idx_users_email ON users(email);

CREATE INDEX idx_room_type_images_room_type_id
ON room_type_images(room_type_id);
