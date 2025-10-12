CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    role VARCHAR(20) NOT NULL, --(‘customer’, ‘mechanic’, ‘admin’, ‘staff’)
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password TEXT NOT NULL, 
    phone VARCHAR(20),
    address TEXT,
    image_url TEXT
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE services (
    service_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE appointments (
    appointment_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    service_id INT REFERENCES services(service_id),
    schedule_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'pending',
    updated_by INT REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() --for status updates or rescheduling
);

CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    quantity INT DEFAULT 0,
    available BOOLEAN DEFAULT TRUE,
    updated_by INT REFERENCES users(user_id),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE tracking (
    tracking_id SERIAL PRIMARY KEY, --FK
    mechanic_id INT REFERENCES users(user_id), --FK
    customer_id INT REFERENCES users(user_id), --FK
    staff_id INT REFERENCES users(user_id), --FK
    status VARCHAR(20) DEFAULT 'en route', --(en route, arrived, completed)
    mechanic_lat DECIMAL(9,6),
    mechanic_long DECIMAL(9,6),
    customer_lat DECIMAL(9,6),
    customer_long DECIMAL(9,6),
    created_at TIMESTAMP DEFAULT NOW(), -- kailan nagsimula ang tracking
    updated_at TIMESTAMP DEFAULT NOW() -- kailan huling na-update ang status
);


-- for transaction records
CREATE TABLE product_sales (
    sale_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(user_id),
    product_id INT REFERENCES products(product_id),
    quantity INT DEFAULT 1,
    total_price NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    sale_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE service_payments (
    payment_id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(appointment_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    service_price NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    paid_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE rescue_payments (
    rescue_payment_id SERIAL PRIMARY KEY,
    tracking_id INT REFERENCES tracking(tracking_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    rescue_fee NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    paid_at TIMESTAMP DEFAULT NOW()
);











DO
$$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_database WHERE datname = 'ride_motto_db'
   ) THEN
      PERFORM dblink_exec('dbname=postgres', 'CREATE DATABASE ride_motto_db');
   END IF;
END
$$;

-- Connect to the database
\c ride_motto_db;

-- =========================
-- USERS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    role VARCHAR(20) NOT NULL, -- (‘customer’, ‘mechanic’, ‘admin’, ‘staff’)
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password TEXT NOT NULL, 
    phone VARCHAR(20),
    address TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- SERVICES TABLE
-- =========================
CREATE TABLE IF NOT EXISTS services (
    service_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- APPOINTMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    service_id INT REFERENCES services(service_id),
    schedule_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'pending',
    updated_by INT REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() -- for status updates or rescheduling
);

-- =========================
-- PRODUCTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS products (
    product_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    quantity INT DEFAULT 0,
    available BOOLEAN DEFAULT TRUE,
    updated_by INT REFERENCES users(user_id),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- TRACKING TABLE
-- =========================
CREATE TABLE IF NOT EXISTS tracking (
    tracking_id SERIAL PRIMARY KEY, -- FK
    mechanic_id INT REFERENCES users(user_id), -- FK
    customer_id INT REFERENCES users(user_id), -- FK
    staff_id INT REFERENCES users(user_id), -- FK
    status VARCHAR(20) DEFAULT 'en route', -- (en route, arrived, completed)
    mechanic_lat DECIMAL(9,6),
    mechanic_long DECIMAL(9,6),
    customer_lat DECIMAL(9,6),
    customer_long DECIMAL(9,6),
    created_at TIMESTAMP DEFAULT NOW(), -- kailan nagsimula ang tracking
    updated_at TIMESTAMP DEFAULT NOW() -- kailan huling na-update ang status
);

-- =========================
-- PRODUCT SALES TABLE
-- =========================
CREATE TABLE IF NOT EXISTS product_sales (
    sale_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(user_id),
    product_id INT REFERENCES products(product_id),
    quantity INT DEFAULT 1,
    total_price NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    sale_date TIMESTAMP DEFAULT NOW()
);

-- =========================
-- SERVICE PAYMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS service_payments (
    payment_id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(appointment_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    service_price NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    paid_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- RESCUE PAYMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS rescue_payments (
    rescue_payment_id SERIAL PRIMARY KEY,
    tracking_id INT REFERENCES tracking(tracking_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    rescue_fee NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    paid_at TIMESTAMP DEFAULT NOW()
);
