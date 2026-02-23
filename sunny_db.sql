-- =========================================
-- CƠ SỞ DỮ LIỆU HOÀN CHỈNH DỰ ÁN SUNNY (E-COMMERCE)
-- Backend: Spring Boot | Frontend: Vue.js
-- Database: MySQL
-- Includes: Google OAuth2 Support & Sample Products with Unsplash Images
-- =========================================

DROP DATABASE IF EXISTS sunny_db;
CREATE DATABASE sunny_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE sunny_db;

-- =========================================
-- 1. USERS & AUTHENTICATION
-- =========================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255),
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    avatar_url LONGTEXT,

    google_id VARCHAR(100) UNIQUE,
    provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',

    role ENUM('CUSTOMER', 'ADMIN', 'STAFF') DEFAULT 'CUSTOMER',
    is_active BOOLEAN DEFAULT TRUE,
    must_change_password BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,

    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_google_id (google_id)
);


-- =========================================
-- 2. ADDRESSES
-- =========================================
CREATE TABLE addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    label VARCHAR(50),
    recipient_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'Vietnam',
    postal_code VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================================
-- 3. CATEGORIES
-- =========================================
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    parent_id BIGINT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- =========================================
-- 4. PRODUCTS
-- =========================================
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    price DECIMAL(10,2) NOT NULL,
    sale_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    stock_quantity INT DEFAULT 0,
    min_stock_level INT DEFAULT 5,
    category_id BIGINT, -- Kept for backward compatibility, now optional
    brand VARCHAR(100),
    weight DECIMAL(8,2),
    dimensions VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- =========================================
-- 4b. PRODUCT CATEGORY ASSIGNMENT (MANY-TO-MANY)
-- =========================================
CREATE TABLE product_category_assignment (
    product_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    PRIMARY KEY (product_id, category_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- =========================================
-- 5. PRODUCT VARIANTS
-- =========================================
CREATE TABLE product_variants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255),
    size VARCHAR(50),
    color VARCHAR(50),
    material VARCHAR(50),
    price DECIMAL(10,2),
    sale_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    stock_quantity INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_variant (product_id, size, color, material),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =========================================
-- 6. PRODUCT IMAGES
-- =========================================
CREATE TABLE product_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =========================================
-- 7. VOUCHERS
-- =========================================
CREATE TABLE vouchers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    discount_type ENUM('PERCENTAGE', 'FIXED_AMOUNT') NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_order_amount DECIMAL(10,2) DEFAULT 0,
    max_discount_amount DECIMAL(10,2),
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    usage_limit INT DEFAULT NULL,
    usage_count INT DEFAULT 0,
    per_user_limit INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);



-- =========================================
-- 8. ORDERS
-- =========================================
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id BIGINT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    shipping_fee DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING','PROCESSING','SHIPPING','DELIVERED','CANCELLED','RETURNED') DEFAULT 'PENDING',
    payment_status ENUM('PENDING','PAID','FAILED','REFUNDED') DEFAULT 'PENDING',
    payment_method ENUM('COD','INTERNET_BANKING') DEFAULT 'COD',
    shipping_address_text TEXT NOT NULL,
    shipping_name VARCHAR(100),
    shipping_phone VARCHAR(20),
    note TEXT,
    cancel_reason TEXT,
    assigned_staff_id BIGINT,
    voucher_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (assigned_staff_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE SET NULL
);

CREATE TABLE voucher_usages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    voucher_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    UNIQUE KEY unique_voucher_order (voucher_id, order_id)
);

-- =========================================
-- 9. ORDER ITEMS
-- =========================================
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT,
    product_variant_id BIGINT,
    product_name VARCHAR(255) NOT NULL,
    product_sku VARCHAR(100),
    size VARCHAR(50),
    color VARCHAR(50),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
);

-- =========================================
-- 10. CART ITEMS
-- =========================================
CREATE TABLE cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_variant_id BIGINT,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
);

-- =========================================
-- 11. REVIEWS
-- =========================================
CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    order_id BIGINT,
    purchased_size VARCHAR(50),
    purchased_color VARCHAR(50),
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
    UNIQUE KEY unique_user_product_order (user_id, product_id, order_id)
);

-- =========================================
-- 12. PAYMENTS
-- =========================================
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    transaction_id VARCHAR(255),
    payment_method VARCHAR(50),
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING','COMPLETED','FAILED') DEFAULT 'PENDING',
    payment_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- =========================================
-- SAMPLE DATA - CATEGORIES
-- =========================================
INSERT INTO categories (name, slug, description) VALUES
('Shirts','shirts','Áo thun, áo sơ mi các loại'),
('Pants','pants','Quần tây, quần jean, kaki'),
('Accessories','accessories','Phụ kiện thời trang'),
('Shoes','shoes','Giày dép các loại'),
('Dresses','dresses','Váy đầm thời trang');

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'GENERAL',
    target_url VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
-- =========================================
-- SAMPLE DATA - VOUCHERS
-- =========================================
INSERT INTO vouchers (code, description, discount_type, discount_value, min_order_amount, start_date, end_date, usage_limit) VALUES
('SUNNYNEW', 'Giảm 10% cho đơn hàng đầu tiên', 'PERCENTAGE', 10.00, 0, CURRENT_TIMESTAMP, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 DAY), 100),
('GIAM50K', 'Giảm 50k cho đơn từ 500k', 'FIXED_AMOUNT', 50000.00, 500000.00, CURRENT_TIMESTAMP, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 14 DAY), 50),
('FREESHIP', 'Miễn phí vận chuyển (giảm 30k)', 'FIXED_AMOUNT', 30000.00, 200000.00, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 10 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 DAY), 200);

-- =========================================
-- SAMPLE DATA - USERS
-- =========================================
INSERT INTO users (username,email,password,first_name,last_name,role,provider) VALUES
('admin','admin@example.com','sunny123','Admin','User','ADMIN','LOCAL'),
('staff','staff@example.com','sunny123','Staff','Member','STAFF','LOCAL'),
('customer','customer@example.com','sunny123','Nguyen','Van A','CUSTOMER','LOCAL');

-- =========================================
-- SAMPLE PRODUCTS WITH UNSPLASH IMAGES
-- =========================================

-- 1. ÁO SƠ MI NAM CÔNG SỞ
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Áo Sơ Mi Nam Công Sở Cao Cấp',
    'ao-so-mi-nam-cong-so-cao-cap',
    'ASM-001',
    'Áo sơ mi nam công sở chất liệu cotton cao cấp, form dáng slim fit hiện đại. Phù hợp cho môi trường văn phòng, họp hành và các sự kiện trang trọng.',
    'Sơ mi công sở cao cấp, form slim fit',
    450000,
    NULL,
    150,
    1,
    'Aristino',
    TRUE,
    TRUE,
    FALSE
);

SET @product_1 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_1, 1);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_1, 'ASM-001-S-WHT', 'Size S - Trắng', 'S', 'Trắng', 30, TRUE),
(@product_1, 'ASM-001-M-WHT', 'Size M - Trắng', 'M', 'Trắng', 40, TRUE),
(@product_1, 'ASM-001-L-WHT', 'Size L - Trắng', 'L', 'Trắng', 35, TRUE),
(@product_1, 'ASM-001-M-BLU', 'Size M - Xanh Navy', 'M', 'Xanh Navy', 25, TRUE),
(@product_1, 'ASM-001-L-BLU', 'Size L - Xanh Navy', 'L', 'Xanh Navy', 20, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_1, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800', TRUE, 1),
(@product_1, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800', FALSE, 2),
(@product_1, 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800', FALSE, 3);

-- 2. QUẦN JEAN NAM (SALE 20%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Quần Jean Nam Slim Fit',
    'quan-jean-nam-slim-fit',
    'QJ-002',
    'Quần jean nam form slim fit ôm vừa vặn, chất liệu denim co giãn nhẹ thoải mái. Màu xanh đậm trẻ trung, dễ phối đồ.',
    'Jean slim fit cao cấp, co giãn nhẹ',
    550000,
    440000,
    120,
    2,
    'Levi''s',
    TRUE,
    TRUE,
    FALSE
);

SET @product_2 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_2, 2);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_2, 'QJ-002-29-BLU', 'Size 29 - Xanh Đậm', '29', 'Xanh Đậm', 20, TRUE),
(@product_2, 'QJ-002-30-BLU', 'Size 30 - Xanh Đậm', '30', 'Xanh Đậm', 30, TRUE),
(@product_2, 'QJ-002-31-BLU', 'Size 31 - Xanh Đậm', '31', 'Xanh Đậm', 25, TRUE),
(@product_2, 'QJ-002-32-BLU', 'Size 32 - Xanh Đậm', '32', 'Xanh Đậm', 25, TRUE),
(@product_2, 'QJ-002-30-BLK', 'Size 30 - Đen', '30', 'Đen', 20, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_2, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', TRUE, 1),
(@product_2, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800', FALSE, 2);

-- 3. ÁO THUN NAM BASIC
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Áo Thun Nam Basic Cotton 100%',
    'ao-thun-nam-basic-cotton',
    'AT-003',
    'Áo thun nam basic form regular, chất liệu cotton 100% thấm hút mồ hôi tốt. Thiết kế đơn giản, dễ phối đồ cho mọi hoàn cảnh.',
    'Thun basic cotton 100%',
    199000,
    NULL,
    200,
    1,
    'Coolmate',
    TRUE,
    FALSE,
    TRUE
);

SET @product_3 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_3, 1);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_3, 'AT-003-M-WHT', 'Size M - Trắng', 'M', 'Trắng', 40, TRUE),
(@product_3, 'AT-003-L-WHT', 'Size L - Trắng', 'L', 'Trắng', 40, TRUE),
(@product_3, 'AT-003-M-BLK', 'Size M - Đen', 'M', 'Đen', 50, TRUE),
(@product_3, 'AT-003-L-BLK', 'Size L - Đen', 'L', 'Đen', 40, TRUE),
(@product_3, 'AT-003-M-GRY', 'Size M - Xám', 'M', 'Xám', 30, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_3, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', TRUE, 1),
(@product_3, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800', FALSE, 2);

-- 4. ÁO KHOÁC NAM (SALE 30%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Áo Khoác Bomber Nam Unisex',
    'ao-khoac-bomber-nam-unisex',
    'AK-004',
    'Áo khoác bomber unisex phong cách năng động, chất liệu polyester chống gió nhẹ. Thiết kế 2 túi zip tiện lợi, có thể mặc cả nam và nữ.',
    'Bomber jacket unisex, chống gió',
    890000,
    623000,
    80,
    1,
    'Local Brand',
    TRUE,
    TRUE,
    TRUE
);

SET @product_4 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_4, 1);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_4, 'AK-004-M-BLK', 'Size M - Đen', 'M', 'Đen', 20, TRUE),
(@product_4, 'AK-004-L-BLK', 'Size L - Đen', 'L', 'Đen', 20, TRUE),
(@product_4, 'AK-004-XL-BLK', 'Size XL - Đen', 'XL', 'Đen', 15, TRUE),
(@product_4, 'AK-004-M-KHK', 'Size M - Kaki', 'M', 'Kaki', 15, TRUE),
(@product_4, 'AK-004-L-KHK', 'Size L - Kaki', 'L', 'Kaki', 10, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_4, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', TRUE, 1),
(@product_4, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800', FALSE, 2),
(@product_4, 'https://images.unsplash.com/photo-1614252235316-8c857d38b72b?w=800', FALSE, 3);

-- 5. QUẦN SHORT NAM
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Quần Short Kaki Nam',
    'quan-short-kaki-nam',
    'QS-005',
    'Quần short kaki nam, chất liệu kaki cao cấp, form dáng suông thoải mái. Thích hợp mặc hàng ngày, đi chơi, du lịch.',
    'Short kaki form suông thoải mái',
    320000,
    NULL,
    100,
    2,
    'Uniqlo',
    TRUE,
    FALSE,
    FALSE
);

SET @product_5 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_5, 2);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_5, 'QS-005-29-BEI', 'Size 29 - Be', '29', 'Be', 20, TRUE),
(@product_5, 'QS-005-30-BEI', 'Size 30 - Be', '30', 'Be', 25, TRUE),
(@product_5, 'QS-005-31-BEI', 'Size 31 - Be', '31', 'Be', 20, TRUE),
(@product_5, 'QS-005-30-BLK', 'Size 30 - Đen', '30', 'Đen', 20, TRUE),
(@product_5, 'QS-005-31-NAV', 'Size 31 - Navy', '31', 'Navy', 15, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_5, 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800', TRUE, 1),
(@product_5, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800', FALSE, 2);

-- 6. GIÀY SNEAKER (SALE 15%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Giày Sneaker Nam Nữ Unisex',
    'giay-sneaker-unisex',
    'GS-006',
    'Giày sneaker thể thao unisex, đế cao su non êm ái. Thiết kế tối giản, dễ phối đồ. Phù hợp cho cả nam và nữ.',
    'Sneaker unisex, đế êm ái',
    650000,
    552500,
    90,
    4,
    'Nike',
    TRUE,
    TRUE,
    FALSE
);

SET @product_6 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_6, 4);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_6, 'GS-006-39-WHT', 'Size 39 - Trắng', '39', 'Trắng', 15, TRUE),
(@product_6, 'GS-006-40-WHT', 'Size 40 - Trắng', '40', 'Trắng', 20, TRUE),
(@product_6, 'GS-006-41-WHT', 'Size 41 - Trắng', '41', 'Trắng', 15, TRUE),
(@product_6, 'GS-006-42-WHT', 'Size 42 - Trắng', '42', 'Trắng', 15, TRUE),
(@product_6, 'GS-006-40-BLK', 'Size 40 - Đen', '40', 'Đen', 15, TRUE),
(@product_6, 'GS-006-41-BLK', 'Size 41 - Đen', '41', 'Đen', 10, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_6, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800', TRUE, 1),
(@product_6, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', FALSE, 2),
(@product_6, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800', FALSE, 3);

-- 7. TÚI XÁCH NAM
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Túi Đeo Chéo Nam Da PU',
    'tui-deo-cheo-nam-da-pu',
    'TX-007',
    'Túi đeo chéo nam chất liệu da PU cao cấp, nhiều ngăn tiện lợi. Thiết kế hiện đại, phù hợp đi làm, đi chơi.',
    'Túi đeo chéo da PU cao cấp',
    380000,
    NULL,
    60,
    3,
    'Pedro',
    TRUE,
    FALSE,
    TRUE
);

SET @product_7 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_7, 3);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_7, 'TX-007-OS-BLK', 'One Size - Đen', 'One Size', 'Đen', 25, TRUE),
(@product_7, 'TX-007-OS-BRN', 'One Size - Nâu', 'One Size', 'Nâu', 20, TRUE),
(@product_7, 'TX-007-OS-BLU', 'One Size - Xanh Navy', 'One Size', 'Xanh Navy', 15, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_7, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', TRUE, 1),
(@product_7, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800', FALSE, 2);

-- 8. ĐẦM NỮ DỰ TIỆC (SALE 25%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Đầm Dự Tiệc Nữ Sang Trọng',
    'dam-du-tiec-nu-sang-trong',
    'DN-008',
    'Đầm dự tiệc nữ thiết kế sang trọng, chất liệu lụa mềm mại. Form dáng ôm vừa vặn, tôn dáng. Phù hợp cho các buổi tiệc, sự kiện.',
    'Đầm tiệc sang trọng, chất lụa cao cấp',
    1200000,
    900000,
    50,
    5,
    'Elise',
    TRUE,
    TRUE,
    TRUE
);

SET @product_8 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_8, 5);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_8, 'DN-008-S-RED', 'Size S - Đỏ', 'S', 'Đỏ', 10, TRUE),
(@product_8, 'DN-008-M-RED', 'Size M - Đỏ', 'M', 'Đỏ', 15, TRUE),
(@product_8, 'DN-008-L-RED', 'Size L - Đỏ', 'L', 'Đỏ', 10, TRUE),
(@product_8, 'DN-008-M-BLK', 'Size M - Đen', 'M', 'Đen', 10, TRUE),
(@product_8, 'DN-008-M-NAV', 'Size M - Navy', 'M', 'Navy', 5, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_8, 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800', TRUE, 1),
(@product_8, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', FALSE, 2),
(@product_8, 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800', FALSE, 3);

-- 9. ÁO POLO NAM
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Áo Polo Nam Pique Cotton',
    'ao-polo-nam-pique-cotton',
    'AP-009',
    'Áo polo nam chất liệu pique cotton thoáng mát, thấm hút mồ hôi tốt. Thiết kế cổ bẻ lịch sự, phù hợp đi làm và đi chơi.',
    'Polo pique cotton, thoáng mát',
    350000,
    NULL,
    130,
    1,
    'Lacoste',
    TRUE,
    TRUE,
    FALSE
);

SET @product_9 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_9, 1);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_9, 'AP-009-M-WHT', 'Size M - Trắng', 'M', 'Trắng', 25, TRUE),
(@product_9, 'AP-009-L-WHT', 'Size L - Trắng', 'L', 'Trắng', 25, TRUE),
(@product_9, 'AP-009-XL-WHT', 'Size XL - Trắng', 'XL', 'Trắng', 20, TRUE),
(@product_9, 'AP-009-M-NAV', 'Size M - Navy', 'M', 'Navy', 20, TRUE),
(@product_9, 'AP-009-L-NAV', 'Size L - Navy', 'L', 'Navy', 20, TRUE),
(@product_9, 'AP-009-M-GRY', 'Size M - Xám', 'M', 'Xám', 20, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_9, 'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=800', TRUE, 1),
(@product_9, 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=800', FALSE, 2);

-- 10. DÉP SANDAL NAM (SALE 10%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Dép Sandal Nam Quai Ngang',
    'dep-sandal-nam-quai-ngang',
    'DS-010',
    'Dép sandal nam quai ngang, đế EVA êm ái chống trơn. Thiết kế đơn giản, thoải mái cho mùa hè.',
    'Sandal quai ngang đế êm',
    250000,
    225000,
    100,
    4,
    'Adidas',
    TRUE,
    FALSE,
    FALSE
);

SET @product_10 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_10, 4);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_10, 'DS-010-40-BLK', 'Size 40 - Đen', '40', 'Đen', 20, TRUE),
(@product_10, 'DS-010-41-BLK', 'Size 41 - Đen', '41', 'Đen', 25, TRUE),
(@product_10, 'DS-010-42-BLK', 'Size 42 - Đen', '42', 'Đen', 20, TRUE),
(@product_10, 'DS-010-41-WHT', 'Size 41 - Trắng', '41', 'Trắng', 20, TRUE),
(@product_10, 'DS-010-42-NAV', 'Size 42 - Navy', '42', 'Navy', 15, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_10, 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800', TRUE, 1),
(@product_10, 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800', FALSE, 2);

-- 11. QUẦN TÂY NAM (SALE 18%)
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Quần Tây Nam Công Sở',
    'quan-tay-nam-cong-so',
    'QT-011',
    'Quần tây nam công sở, chất liệu vải tuyết mưa cao cấp không nhăn. Form dáng suông vừa vặn, thoải mái cả ngày dài.',
    'Quần tây công sở, vải cao cấp',
    480000,
    393600,
    110,
    2,
    'Owen',
    TRUE,
    TRUE,
    FALSE
);

SET @product_11 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_11, 2);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_11, 'QT-011-29-BLK', 'Size 29 - Đen', '29', 'Đen', 20, TRUE),
(@product_11, 'QT-011-30-BLK', 'Size 30 - Đen', '30', 'Đen', 25, TRUE),
(@product_11, 'QT-011-31-BLK', 'Size 31 - Đen', '31', 'Đen', 20, TRUE),
(@product_11, 'QT-011-30-NAV', 'Size 30 - Navy', '30', 'Navy', 20, TRUE),
(@product_11, 'QT-011-31-GRY', 'Size 31 - Xám', '31', 'Xám', 25, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_11, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800', TRUE, 1),
(@product_11, 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800', FALSE, 2);

-- 12. VÍ DA NAM
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, stock_quantity, category_id, brand, is_active, is_featured, is_new)
VALUES (
    'Ví Da Nam Cao Cấp',
    'vi-da-nam-cao-cap',
    'VD-012',
    'Ví da nam chất liệu da bò thật cao cấp, nhiều ngăn card tiện lợi. Thiết kế thanh lịch, sang trọng.',
    'Ví da bò thật, nhiều ngăn',
    420000,
    NULL,
    75,
    3,
    'Mont Blanc',
    TRUE,
    FALSE,
    TRUE
);

SET @product_12 = LAST_INSERT_ID();
INSERT INTO product_category_assignment (product_id, category_id) VALUES (@product_12, 3);

INSERT INTO product_variants (product_id, sku, name, size, color, stock_quantity, is_active) VALUES
(@product_12, 'VD-012-OS-BLK', 'One Size - Đen', 'One Size', 'Đen', 30, TRUE),
(@product_12, 'VD-012-OS-BRN', 'One Size - Nâu', 'One Size', 'Nâu', 25, TRUE),
(@product_12, 'VD-012-OS-TAN', 'One Size - Tan', 'One Size', 'Tan', 20, TRUE);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(@product_12, 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800', TRUE, 1),
(@product_12, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800', FALSE, 2);


-- =========================================
-- 13. INVENTORY MANAGEMENT - SUPPLIERS
-- =========================================
CREATE TABLE suppliers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    tax_code VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_supplier_code (code),
    INDEX idx_supplier_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 14. INVENTORY MANAGEMENT - PURCHASE ORDERS
-- =========================================
CREATE TABLE purchase_orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    po_number VARCHAR(50) NOT NULL UNIQUE,
    supplier_id BIGINT NOT NULL,
    order_date DATE NOT NULL,
    expected_delivery_date DATE,
    actual_delivery_date DATE,
    status ENUM('DRAFT', 'INSPECTING', 'CONFIRMED', 'RECEIVED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    shipping_fee DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_by BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_po_number (po_number),
    INDEX idx_po_status (status),
    INDEX idx_po_supplier (supplier_id),
    INDEX idx_po_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 15. INVENTORY MANAGEMENT - PURCHASE ORDER ITEMS
-- =========================================
CREATE TABLE purchase_order_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    purchase_order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_variant_id BIGINT,
    product_name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    cost_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (product_variant_id) REFERENCES product_variants(id),
    INDEX idx_poi_purchase_order (purchase_order_id),
    INDEX idx_poi_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- SAMPLE DATA - SUPPLIERS
-- =========================================
INSERT INTO suppliers (name, code, contact_person, email, phone, address, tax_code, is_active) VALUES
('Công ty TNHH ABC Fashion', 'SUP-001', 'Nguyễn Văn A', 'contact@abcfashion.com', '0901234567', '123 Đường Lê Lợi, Quận 1, TP.HCM', '0123456789', TRUE),
('Nhà cung cấp XYZ Textiles', 'SUP-002', 'Trần Thị B', 'info@xyztextiles.vn', '0907654321', '456 Đường Nguyễn Huệ, Quận 3, TP.HCM', '9876543210', TRUE),
('Công ty CP Thời Trang Việt', 'SUP-003', 'Lê Văn C', 'sales@vietnamfashion.vn', '0912345678', '789 Đường Hai Bà Trưng, Quận 1, TP.HCM', '5555666677', TRUE);

-- =========================================
-- DATABASE SETUP COMPLETE
-- =========================================
