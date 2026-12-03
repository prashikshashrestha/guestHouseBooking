
-- ============================================================
-- GUEST HOUSE BOOKING SYSTEM
-- Complete Database Schema
-- MySQL 8.0.16+
-- ============================================================

CREATE DATABASE IF NOT EXISTS guest_house_booking
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE guest_house_booking;


-- ============================================================
-- 1. USERS
-- Admin, manager, receptionist, staff and guest accounts
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,

    role ENUM(
        'ADMIN',
        'MANAGER',
        'RECEPTIONIST',
        'STAFF',
        'GUEST'
    ) NOT NULL DEFAULT 'STAFF',

    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ============================================================
-- 2. GUESTS
-- Guest personal information and registration profile
-- ============================================================

CREATE TABLE IF NOT EXISTS guests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NULL,

    name VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(30),
    address VARCHAR(255),

    id_type VARCHAR(50),
    id_number VARCHAR(100),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_guests_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;


-- ============================================================
-- 3. ROOM CATEGORIES
-- ============================================================

CREATE TABLE IF NOT EXISTS room_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,
    description TEXT,

    price_per_night DECIMAL(10,2) NOT NULL,
    max_guests INT NOT NULL,

    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CHECK (price_per_night >= 0),
    CHECK (max_guests > 0)
) ENGINE=InnoDB;


-- ============================================================
-- 4. ROOMS
-- ============================================================

CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,

    room_number VARCHAR(20) NOT NULL UNIQUE,
    category_id INT NOT NULL,

    floor INT,
    description TEXT,

    status ENUM(
        'AVAILABLE',
        'OCCUPIED',
        'MAINTENANCE',
        'INACTIVE'
    ) DEFAULT 'AVAILABLE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_rooms_category
        FOREIGN KEY (category_id)
        REFERENCES room_categories(id),

    INDEX idx_rooms_category (category_id),
    INDEX idx_rooms_status (status)
) ENGINE=InnoDB;


-- ============================================================
-- 5. AMENITIES
-- ============================================================

CREATE TABLE IF NOT EXISTS amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,
    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ============================================================
-- 6. ROOM AMENITIES
-- Many-to-many relationship between rooms and amenities
-- ============================================================

CREATE TABLE IF NOT EXISTS room_amenities (
    room_id INT NOT NULL,
    amenity_id INT NOT NULL,

    PRIMARY KEY (room_id, amenity_id),

    FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON DELETE CASCADE,

    FOREIGN KEY (amenity_id)
        REFERENCES amenities(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;


-- ============================================================
-- 7. ROOM MEDIA
-- ============================================================

CREATE TABLE IF NOT EXISTS room_media (
    id INT AUTO_INCREMENT PRIMARY KEY,

    room_id INT NOT NULL,

    media_type ENUM('IMAGE', 'VIDEO') NOT NULL,
    media_url VARCHAR(500) NOT NULL,

    caption VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON DELETE CASCADE,

    INDEX idx_room_media_room (room_id)
) ENGINE=InnoDB;


-- ============================================================
-- 8. BOOKINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,

    guest_id INT NOT NULL,
    booking_reference VARCHAR(50) NOT NULL UNIQUE,

    check_in DATETIME NOT NULL,
    check_out DATETIME NOT NULL,

    booking_source ENUM('ONLINE', 'OFFLINE') NOT NULL,

    status ENUM(
        'PENDING',
        'CONFIRMED',
        'CHECKED_IN',
        'CHECKED_OUT',
        'CANCELLED'
    ) DEFAULT 'PENDING',

    special_request TEXT,

    created_by INT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (guest_id)
        REFERENCES guests(id),

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE SET NULL,

    CHECK (check_out > check_in),

    INDEX idx_bookings_guest (guest_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_dates (check_in, check_out)
) ENGINE=InnoDB;


-- ============================================================
-- 9. BOOKING ROOMS
-- ============================================================

CREATE TABLE IF NOT EXISTS booking_rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL,
    room_id INT NOT NULL,

    number_of_guests INT DEFAULT 1,

    price_per_night DECIMAL(10,2) NOT NULL,
    number_of_nights INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON DELETE CASCADE,

    FOREIGN KEY (room_id)
        REFERENCES rooms(id),

    UNIQUE (booking_id, room_id),

    CHECK (number_of_guests > 0),
    CHECK (price_per_night >= 0),
    CHECK (number_of_nights > 0),
    CHECK (subtotal >= 0),

    INDEX idx_booking_rooms_room (room_id)
) ENGINE=InnoDB;


-- ============================================================
-- 10. PAYMENTS
-- Booking payment records
-- ============================================================

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL,

    amount DECIMAL(10,2) NOT NULL,

    payment_method ENUM(
        'CASH',
        'CARD',
        'ONLINE'
    ) NOT NULL,

    payment_status ENUM(
        'PENDING',
        'PAID',
        'FAILED',
        'REFUNDED'
    ) DEFAULT 'PENDING',

    transaction_id VARCHAR(150),

    paid_at DATETIME,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id),

    CHECK (amount > 0),

    INDEX idx_payments_booking (booking_id),
    INDEX idx_payments_status (payment_status)
) ENGINE=InnoDB;


-- ============================================================
-- 11. FOOD CATEGORIES
-- ============================================================

CREATE TABLE IF NOT EXISTS food_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ============================================================
-- 12. FOOD ITEMS
-- ============================================================

CREATE TABLE IF NOT EXISTS food_items (
    id INT AUTO_INCREMENT PRIMARY KEY,

    category_id INT NOT NULL,

    name VARCHAR(150) NOT NULL,
    description TEXT,

    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),

    status ENUM(
        'AVAILABLE',
        'UNAVAILABLE'
    ) DEFAULT 'AVAILABLE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id)
        REFERENCES food_categories(id),

    CHECK (price >= 0),

    INDEX idx_food_items_category (category_id),
    INDEX idx_food_items_status (status)
) ENGINE=InnoDB;


-- ============================================================
-- 13. FOOD ORDERS
-- Supports room service and restaurant walk-ins
-- ============================================================

CREATE TABLE IF NOT EXISTS food_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NULL,
    guest_id INT NULL,
    room_id INT NULL,

    customer_name VARCHAR(150) NULL,
    customer_phone VARCHAR(30) NULL,

    order_type ENUM('ROOM', 'RESTAURANT') NOT NULL,

    status ENUM(
        'PENDING',
        'CONFIRMED',
        'PREPARING',
        'READY',
        'DELIVERED',
        'CANCELLED'
    ) DEFAULT 'PENDING',

    total_amount DECIMAL(10,2) DEFAULT 0,

    special_instruction TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id),

    -- No ON DELETE SET NULL here.
    -- This avoids the MySQL CHECK constraint conflict.
    FOREIGN KEY (guest_id)
        REFERENCES guests(id),

    FOREIGN KEY (room_id)
        REFERENCES rooms(id),

    CHECK (
        (
            order_type = 'ROOM'
            AND booking_id IS NOT NULL
            AND guest_id IS NOT NULL
            AND room_id IS NOT NULL
        )
        OR
        (
            order_type = 'RESTAURANT'
            AND room_id IS NULL
            AND (
                guest_id IS NOT NULL
                OR customer_name IS NOT NULL
            )
        )
    ),

    CHECK (total_amount >= 0),

    INDEX idx_food_orders_booking (booking_id),
    INDEX idx_food_orders_guest (guest_id),
    INDEX idx_food_orders_status (status)
) ENGINE=InnoDB;


-- ============================================================
-- 14. FOOD ORDER ITEMS
-- ============================================================

CREATE TABLE IF NOT EXISTS food_order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,

    order_id INT NOT NULL,
    food_item_id INT NOT NULL,

    quantity INT NOT NULL,

    unit_price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (order_id)
        REFERENCES food_orders(id)
        ON DELETE CASCADE,

    FOREIGN KEY (food_item_id)
        REFERENCES food_items(id),

    CHECK (quantity > 0),
    CHECK (unit_price >= 0),
    CHECK (subtotal >= 0),

    INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB;


-- ============================================================
-- 15. EXPENSES
-- ============================================================

CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL,

    expense_type ENUM(
        'ROOM',
        'FOOD',
        'SERVICE',
        'OTHER'
    ) NOT NULL,

    description VARCHAR(255),
    amount DECIMAL(10,2) NOT NULL,

    reference_id INT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id),

    CHECK (amount >= 0),

    INDEX idx_expenses_booking (booking_id),
    INDEX idx_expenses_type (expense_type)
) ENGINE=InnoDB;


-- ============================================================
-- 16. INVOICES
-- One final invoice per booking
-- ============================================================

CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL UNIQUE,

    invoice_number VARCHAR(50) NOT NULL UNIQUE,

    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,

    total_amount DECIMAL(10,2) NOT NULL,

    paid_amount DECIMAL(10,2) DEFAULT 0,
    due_amount DECIMAL(10,2) DEFAULT 0,

    status ENUM(
        'UNPAID',
        'PARTIAL',
        'PAID'
    ) DEFAULT 'UNPAID',

    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id),

    CHECK (subtotal >= 0),
    CHECK (tax >= 0),
    CHECK (discount >= 0),
    CHECK (total_amount >= 0),
    CHECK (paid_amount >= 0),
    CHECK (due_amount >= 0),

    INDEX idx_invoices_status (status)
) ENGINE=InnoDB;


-- ============================================================
-- 17. WEBSITE SETTINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS website_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,

    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ============================================================
-- 18. WEBSITE PAGES
-- ============================================================

CREATE TABLE IF NOT EXISTS website_pages (
    id INT AUTO_INCREMENT PRIMARY KEY,

    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,

    content TEXT,

    status ENUM(
        'PUBLISHED',
        'DRAFT'
    ) DEFAULT 'DRAFT',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ============================================================
-- 19. WEBSITE SECTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS website_sections (
    id INT AUTO_INCREMENT PRIMARY KEY,

    page_id INT NOT NULL,

    section_type VARCHAR(50),
    title VARCHAR(255),
    content TEXT,

    image_url VARCHAR(500),

    display_order INT DEFAULT 0,

    status ENUM(
        'ACTIVE',
        'INACTIVE'
    ) DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (page_id)
        REFERENCES website_pages(id)
        ON DELETE CASCADE,

    INDEX idx_website_sections_page (page_id)
) ENGINE=InnoDB;


-- ============================================================
-- 20. INVOICE ITEMS
-- Individual charges on the final invoice
-- ============================================================

CREATE TABLE IF NOT EXISTS invoice_items (
    id INT AUTO_INCREMENT PRIMARY KEY,

    invoice_id INT NOT NULL,

    description VARCHAR(255) NOT NULL,

    quantity INT NOT NULL DEFAULT 1,

    unit_price DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (invoice_id)
        REFERENCES invoices(id)
        ON DELETE CASCADE,

    CHECK (quantity > 0),
    CHECK (unit_price >= 0),
    CHECK (line_total >= 0),

    INDEX idx_invoice_items_invoice (invoice_id)
) ENGINE=InnoDB;


-- ============================================================
-- 21. PAYMENT TRANSACTIONS
-- eSewa and Khalti transaction attempts
-- ============================================================

CREATE TABLE IF NOT EXISTS payment_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,

    payment_id INT NOT NULL,

    provider ENUM(
        'ESEWA',
        'KHALTI'
    ) NOT NULL,

    merchant_reference VARCHAR(150) NOT NULL UNIQUE,

    provider_transaction_id VARCHAR(150) NULL,

    amount DECIMAL(10,2) NOT NULL,

    status ENUM(
        'INITIATED',
        'PENDING',
        'SUCCESS',
        'FAILED',
        'REFUNDED'
    ) DEFAULT 'INITIATED',

    verification_reference VARCHAR(255),

    verified_at DATETIME,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (payment_id)
        REFERENCES payments(id)
        ON DELETE CASCADE,

    CHECK (amount > 0),

    UNIQUE KEY uq_provider_transaction (
        provider,
        provider_transaction_id
    ),

    INDEX idx_payment_transactions_payment (payment_id),
    INDEX idx_payment_transactions_status (status)
) ENGINE=InnoDB;


-- ============================================================
-- DATABASE CREATION COMPLETED
-- ============================================================

SHOW TABLES;
