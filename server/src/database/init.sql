-- =========================
-- CREATE DATABASE (if not exists)
-- =========================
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
    firstname VARCHAR(50),
    lastname VARCHAR(50),
    email VARCHAR(100) UNIQUE NOT NULL,
    password TEXT NOT NULL, 
    phone VARCHAR(20),
    address TEXT,
    image_url TEXT,
    otp VARCHAR(10),
    otp_expiry TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- MECHANICS_USERS TABLE // oprtional details for mechanics
-- =========================
CREATE TABLE IF NOT EXISTS mechanics_users (
    mechanic_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) UNIQUE,
    specialty VARCHAR(100),
    availability VARCHAR(20) DEFAULT 'available' -- (available, busy, offline)
);

-- =========================
-- SERVICES TABLE
-- =========================
CREATE TABLE IF NOT EXISTS services (
    service_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    discount_type VARCHAR(20) DEFAULT 'none' CHECK (discount_type IN ('none', 'percentage', 'fixed')),
    discount_value NUMERIC(10,2) DEFAULT 0 CHECK (discount_value >= 0),
    availability BOOLEAN DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ALTER TABLE services
--     ADD COLUMN IF NOT EXISTS discount_type VARCHAR(20) DEFAULT 'none',
--     ADD COLUMN IF NOT EXISTS discount_value NUMERIC(10,2) DEFAULT 0;

-- =========================
-- APPOINTMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id) NULL,
    -- service_id INT REFERENCES services(service_id),
    schedule_date DATE NOT NULL,
    schedule_time TIME NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending', -- Pending, Confirmed, Completed, Failed, Cancelled
    updated_by INT REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- APPOINTMENT_SERVICES TABLE (junction table for multiple services)
-- =========================
CREATE TABLE IF NOT EXISTS appointment_services (
    appointment_service_id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    service_id INT REFERENCES services(service_id),
    price NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);


-- =========================
-- SERVICE PAYMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS service_payments (
    payment_id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(appointment_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id) NULL,
    service_price NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(30) DEFAULT 'unpaid', -- (unpaid, paid, failed)
    paid_at TIMESTAMP DEFAULT NOW(),
    proof_image_url TEXT
);

-- =========================
-- PRODUCTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS products (
    product_id SERIAL PRIMARY KEY,
    productname VARCHAR(100) NOT NULL,
    description TEXT,
    price NUMERIC(10,2),
    discount_type VARCHAR(20) DEFAULT 'none' CHECK (discount_type IN ('none', 'percentage', 'fixed')),
    discount_value NUMERIC(10,2) DEFAULT 0 CHECK (discount_value >= 0),
    quantity INT DEFAULT 0,
    availability BOOLEAN DEFAULT TRUE,
    updated_by INT REFERENCES users(user_id),
    category VARCHAR(255),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ALTER TABLE products
--     ADD COLUMN IF NOT EXISTS discount_type VARCHAR(20) DEFAULT 'none',
--     ADD COLUMN IF NOT EXISTS discount_value NUMERIC(10,2) DEFAULT 0;

-- =========================
-- TRACKING TABLE
-- =========================
CREATE TABLE IF NOT EXISTS tracking (
    tracking_id SERIAL PRIMARY KEY,
    mechanic_id INT REFERENCES users(user_id),
    customer_id INT REFERENCES users(user_id),
    staff_id INT REFERENCES users(user_id),
    status VARCHAR(30) DEFAULT 'requesting', -- (requesting, en route, arrived, completed)
    mechanic_lat DECIMAL(9,6),
    mechanic_long DECIMAL(9,6),
    customer_lat DECIMAL(9,6),
    customer_long DECIMAL(9,6),
    problem_description TEXT,
    problem_type VARCHAR(50),        -- (Flat Tire, Dead Battery, Engine Overheating, Car Stalled, Brake Failure, Others)
    vehicle_type VARCHAR(20),        -- (car, motorcycle)
    vehicle_unit VARCHAR(100),       -- (Honda Click 125i, Toyota Vios, etc.)
    problem_image_url TEXT,          -- optional photo upload ng customer
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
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
-- RESCUE PAYMENTS TABLE
-- =========================
CREATE TABLE IF NOT EXISTS rescue_payments (
    rescue_payment_id SERIAL PRIMARY KEY,
    tracking_id INT REFERENCES tracking(tracking_id),
    customer_id INT REFERENCES users(user_id),
    mechanic_id INT REFERENCES users(user_id),
    rescue_fee NUMERIC(10,2) NOT NULL,
    service_fee NUMERIC(10,2) DEFAULT 0,
    distance_km DECIMAL(10,2),       -- para sa distance-based rescue fee computation
    payment_method VARCHAR(50),
    payment_status VARCHAR(30) DEFAULT 'unpaid',
    proof_image_url TEXT,            -- GCash proof of payment
    paid_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- SOCKET SESSIONS TABLE (for Socket.IO)
-- =========================
CREATE TABLE IF NOT EXISTS socket_sessions (
    session_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    socket_id VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL, -- ('customer', 'mechanic')
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    connected_at TIMESTAMP DEFAULT NOW(),
    last_activity TIMESTAMP DEFAULT NOW()
);

-- =========================
-- SOCKET EVENTS LOG TABLE (for Socket.IO debugging/monitoring)
-- =========================
CREATE TABLE IF NOT EXISTS socket_events_log (
    event_id SERIAL PRIMARY KEY,
    socket_id VARCHAR(255),
    user_id INT REFERENCES users(user_id),
    event_name VARCHAR(100) NOT NULL,
    event_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- DATA FOR SERVICES TABLE
-- =========================
INSERT INTO services (name, description, price, image_url)
VALUES
('CVT CLEANING SERVICE PROMO', 'cvt cleaning for a renewed and maintained cvt engine. 115cc to 160cc', 200, '/uploads/services/cvt_cleaning_service.png'),
('PMS PACKAGE PROMO', 'fuel injector cleaning, throttle body cleaning, change oil, fuel filter replacement, ECU diagnose, fault code renewal, TPS/ISC calibration, airbox cleaning, engine wash, cvt cleaning, change gear oil, spark plug replacement', 800, '/uploads/services/pms_package_service.png'),
('MAGNETO CLEANING PROMO', 'magneto repaint, stator cleaning, change coolant radiator, magneto oil seal replacement', 700, '/uploads/services/magneto_cleaning_service.png'),
('DEEP CLEANING PROMO', 'Bring back your motorcycle to its old new edge through our deep cleaning service', 1300, '/uploads/services/deep_cleaning_service.png'),
('SCOOTER PROMO ADV & PCX', 'fuel injector cleaning, throttle body cleaning, change oil, fuel filter replacement, ECU diagnose, fault code renewal, TPS/ISC calibration, airbox cleaning, engine wash, cvt cleaning, change gear oil, spark plug replacement', 1200, '/uploads/services/scooter_promo_adv_pcx_service.png'),
('UNDERBONE PROMO', 'fuel injector cleaning, throttle body cleaning, change oil, fuel filter replacement, ECU diagnose, fault code renewal, TPS/ISC calibration, airbox cleaning, engine wash, cvt cleaning, change gear oil, spark plug replacement, front and rear break cleaning, sprocket set cleaning', 800, '/uploads/services/underbone_service.png');

-- =========================
-- DATA FOR PRODUCTS TABLE
-- =========================
INSERT INTO products (productname, description, price, availability, category, image_url, quantity)
VALUES
('SUNRACING CVT KIT', 'High-performance CVT kit designed for optimal belt grip and smoother acceleration. Ideal for 125cc–160cc scooters.', 4500.00, TRUE, 'CVT', '/uploads/products/sunracing-cvt.jpg', 12),
('STREETKING SIDE MIRROR V1', 'Durable, wide-angle side mirrors with anti-glare coating. Sleek design for urban riders.', 750.00, TRUE, 'Mirrors', '/uploads/products/streetking-sidemirror.jpg', 20),
('STREETKING SIDE MIRROR V2', 'Upgraded version with adjustable arms and reinforced joints for better stability at high speeds.', 950.00, TRUE, 'Mirrors', '/uploads/products/streetking-sidemirror2.jpg', 15),
('RCB MONO SHOCK V1', 'Entry-level RCB shock absorber with adjustable preload. Perfect for daily commuting and light touring.', 3200.00, TRUE, 'Shocks', '/uploads/products/rcb1-shock.png', 8),
('RCB DUAL SHOCK SET', 'Heavy-duty dual shock set with nitrogen gas technology. Enhances rear stability and comfort.', 5800.00, TRUE, 'Shocks', '/uploads/products/rcb-dualshock.jpg', 10),
('RCB SHOCK V2 PRO', 'Advanced RCB shock with multi-stage damping and CNC-machined components. Built for performance riders.', 7200.00, TRUE, 'Shocks', '/uploads/products/rcb-shockv2.png', 6),
('MUTARARU CVT SYSTEM', 'Japanese-engineered CVT system with heat-resistant pulleys and long-life belt. Designed for aggressive riding.', 5200.00, TRUE, 'CVT', '/uploads/products/mutarru-cvt.jpg', 9),
('KENOCHI PERFORMANCE PIPE', 'Stainless steel exhaust pipe with tuned backpressure for improved torque and sound. Fits most underbones.', 2800.00, TRUE, 'Exhaust', '/uploads/products/kenochi-pipe.jpg', 14),
('JVT V3 RACING PIPE', 'Third-gen JVT pipe with ceramic coating and race-tuned flow. Delivers crisp throttle response.', 3500.00, TRUE, 'Exhaust', '/uploads/products/jvtv3-pipe.jpg', 7),
('JVT CVT UPGRADE KIT', 'Complete CVT upgrade kit with torque spring, sliders, and reinforced clutch bell. Ideal for drag setups.', 4900.00, TRUE, 'CVT', '/uploads/products/jvt-cvt.jpg', 11);

-- =========================
-- DATA FOR MECHANICS (SAFE INSERT)
-- =========================
-- Insert mechanics into users table
-- Insert mechanics into users table
INSERT INTO users (role, firstname, lastname, email, password, phone, address)
VALUES 
('mechanic', 'Juan', 'Dela Cruz', 'juan@example.com', 'password123', '09171234567', '123 Main St, Manila');
-- ('mechanic', 'Maria', 'Santos', 'maria@example.com', 'password123', '09179876543', '456 Rizal St, Quezon City'),
-- ('mechanic', 'Pedro', 'Reyes', 'pedro@example.com', 'password123', '09172345678', '789 Mabini St, Manila'),
-- ('mechanic', 'Ana', 'Lopez', 'ana@example.com', 'password123', '09173456789', '321 Bonifacio St, Makati'),
-- ('mechanic', 'Ramon', 'Garcia', 'ramon@example.com', 'password123', '09174567890', '654 España Blvd, Manila');


-- Insert into mechanics_users ONLY if not exists
INSERT INTO mechanics_users (user_id, specialty, availability)
SELECT u.user_id,
       CASE 
         WHEN u.firstname = 'Juan' THEN 'Engine Repair'
        --  WHEN u.firstname = 'Maria' THEN 'Tire Replacement'
        --  WHEN u.firstname = 'Pedro' THEN 'Oil Change'
        --  WHEN u.firstname = 'Ana' THEN 'Brake System'
        --  WHEN u.firstname = 'Ramon' THEN 'Battery & Electrical'
       END,
       'available'
FROM users u
LEFT JOIN mechanics_users m ON u.user_id = m.user_id
WHERE u.role = 'mechanic'
  AND m.user_id IS NULL;


INSERT INTO users (role, firstname, lastname, email, password, phone, address)
VALUES (
  'admin',
  'Admin',
  'RideMoto',
  'testadmin',
  '$2b$10$7sJ5vsmKjVqFUir6LlBIu.0Pth/DpxFnD27f62KgzROr5q6FBWIsa',
  '',
  'RideMoto HQ'
);
-- node -e "const bcrypt = require('bcrypt'); bcrypt.hash('testadmin', 10).then(h => console.log(h))"

CREATE TABLE IF NOT EXISTS store_unavailable_dates (
    id SERIAL PRIMARY KEY,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);