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
    show_on_homepage BOOLEAN DEFAULT FALSE,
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
    material_and_care TEXT,
    size_guide TEXT,
    short_description VARCHAR(500),
    price DECIMAL(20,2) NOT NULL,
    sale_price DECIMAL(20,2),
    cost_price DECIMAL(20,2),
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
    price DECIMAL(20,2),
    sale_price DECIMAL(20,2),
    cost_price DECIMAL(20,2),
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
    discount_value DECIMAL(20,2) NOT NULL,
    min_order_amount DECIMAL(20,2) DEFAULT 0,
    max_discount_amount DECIMAL(20,2),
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
    subtotal DECIMAL(20,2) NOT NULL,
    shipping_fee DECIMAL(20,2) DEFAULT 0,
    discount_amount DECIMAL(20,2) DEFAULT 0,
    total_amount DECIMAL(20,2) NOT NULL,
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
    price DECIMAL(20,2) NOT NULL,
    total_price DECIMAL(20,2) NOT NULL,
    cost_price DECIMAL(20,2),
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
    amount DECIMAL(20,2) NOT NULL,
    status ENUM('PENDING','COMPLETED','FAILED') DEFAULT 'PENDING',
    payment_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);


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
-- SAMPLE DATA - USERS
-- =========================================
INSERT INTO users (username,email,password,first_name,last_name,role,provider) VALUES
('admin','admin@example.com','sunny123','Admin','User','ADMIN','LOCAL');

-- =========================================
-- SAMPLE DATA - CATEGORIES
-- =========================================
INSERT INTO categories (id, name, slug, description, parent_id) VALUES
(1, 'NAM', 'nam', 'Danh mục thời trang dành cho nam giới', NULL),
(2, 'NỮ', 'nu', 'Danh mục thời trang dành cho nữ giới', NULL),
(3, 'PHỤ KIỆN', 'phu-kien', 'Các loại phụ kiện thời trang', NULL),
(4, 'THƯƠNG HIỆU', 'thuong-hieu', 'Sản phẩm theo các thương hiệu nổi bật', NULL);

INSERT INTO categories (name, slug, description, parent_id) VALUES
-- Subcategories cho NAM (parent_id = 1)
('Áo thun nam', 'ao-thun-nam', 'Áo thun cộc tay, dài tay nam', 1),
('Áo sơ mi nam', 'ao-so-mi-nam', 'Áo sơ mi công sở, casual nam', 1),
('Áo khoác nam', 'ao-khoac-nam', 'Áo khoác gió, áo khoác denim nam', 1),
('Quần jean nam', 'quan-jean-nam', 'Quần jean dài, short nam', 1),
('Quần tây nam', 'quan-tay-nam', 'Quần tây âu phục nam', 1),

-- Subcategories cho NỮ (parent_id = 2)
('Váy đầm nữ', 'vay-dam-nu', 'Váy công sở, đầm dự tiệc', 2),
('Áo thun nữ', 'ao-thun-nu', 'Áo thun form rộng, crop-top nữ', 2),
('Áo sơ mi nữ', 'ao-so-mi-nu', 'Áo sơ mi nữ đa dạng kiểu dáng', 2),
('Áo khoác nữ', 'ao-khoac-nu', 'Áo khoác blazer, cardigan nữ', 2),
('Quần jean nữ', 'quan-jean-nu', 'Quần jean nữ cá tính', 2),

-- Subcategories cho PHỤ KIỆN (parent_id = 3)
('Túi xách', 'tui-xach', 'Túi xách da, túi đeo chéo', 3),
('Balo', 'balo', 'Balo thời trang, balo laptop', 3),
('Mắt kính', 'mat-kinh', 'Mắt kính râm, mắt kính thời trang', 3),
('Đồng hồ', 'dong-ho', 'Đồng hồ nam, nữ sành điệu', 3),
('Giày dép', 'giay-dep', 'Giày đi bộ, giày cao gót, sneaker', 3),

-- Subcategories cho THƯƠNG HIỆU (parent_id = 4)
('Nike', 'thuong-hieu-nike', 'Thương hiệu thể thao đồ tập Nike', 4),
('Adidas', 'thuong-hieu-adidas', 'Thời trang và giày Adidas', 4),
('Gucci', 'thuong-hieu-gucci', 'Thương hiệu thời trang cao cấp Gucci', 4),
('Chanel', 'thuong-hieu-chanel', 'Thương hiệu cao cấp Chanel', 4),
('Local Brand', 'thuong-hieu-local-brand', 'Các thương hiệu nội địa Việt Nam', 4);

-- =========================================
-- SAMPLE DATA - PRODUCTS
-- =========================================
INSERT INTO products (id, name, slug, sku, description, material_and_care, size_guide, price, stock_quantity, category_id, brand) VALUES
(1, 'Giày thể thao Nike Air Force 1', 'nike-air-force-1', 'NK-AF1-001', 'Giày thể thao Nike Air Force 1 chính hãng thiết kế trẻ trung.', 'Chất liệu da thật và da tổng hợp. Dùng khăn ẩm nhẹ nhàng lau sạch.', 'Form chuẩn, chọn size theo bảng size Nike (39 - 44).', 0, 0, 20, 'Nike'),
(2, 'Áo khoác gió thể thao Nike', 'ao-khoac-gio-nike', 'NK-AKG-002', 'Áo khoác gió thể thao nhẹ nhàng thoáng mát, phù hợp chạy bộ.', 'Chất liệu 100% Polyester. Giặt máy ở nhiệt độ thường.', 'Form ôm nhẹ vừa vặn, xem bảng size S-XXL áo thể thao Nike.', 0, 0, 20, 'Nike'),
(3, 'Giày chạy bộ Adidas Ultraboost 22', 'adidas-ultraboost-22', 'AD-UB22-003', 'Giày chạy bộ cực êm ái với công nghệ BOOST tiên tiến từ Adidas.', 'Vải dệt Primeknit cao cấp. Hạn chế giặt ngâm tẩy rửa mạnh.', 'Fit siêu vừa khít cổ chân. Tham khảo size từ 39-44.', 0, 0, 21, 'Adidas'),
(4, 'Áo thun nam Adidas Originals', 'ao-thun-adidas-originals', 'AD-ATS-004', 'Áo thun in logo lá đặc trưng của dòng Originals năng động.', '100% Cotton hữu cơ thân thiện môi trường. Lộn trái khi giặt.', 'Dáng regular fit, M (55kg-65kg), L (65kg-75kg), XL (75kg-85kg).', 0, 0, 21, 'Adidas'),
(5, 'Túi xách da nữ Gucci Marmont', 'tui-xach-gucci-marmont', 'GC-TX-005', 'Túi xách da thật cao cấp, thiết kế tỉ mỉ, sang trọng từ Gucci.', 'Da bê nguyên tấm, chống xước. Vệ sinh bằng lotion mềm của hãng.', 'Kích thước túi: 22x13x6 cm (Ngang x Cao x Rộng).', 0, 0, 22, 'Gucci'),
(6, 'Áo khoác Tweed nữ Chanel cổ điển', 'ao-khoac-tweed-chanel', 'CN-AK-006', 'Dòng áo khoác dệt từ vải Tweed thanh lịch, mang phong cách hoàng gia.', 'Vải Tweed cao cấp pha kim tuyến lấp lánh. Giặt hấp khô (Dry Clean Only).', 'Bảng size 34-40 thiết kế Pháp đặc trưng (Form vừa nữ châu Á).', 0, 0, 23, 'Chanel'),
(7, 'Áo thun Unisex Local Brand Original', 'ao-thun-unisex-local-brand', 'LB-AT-007', 'Áo thun form rộng thoải mái, chất liệu cotton 100% thấm hút tốt.', '100% Cotton siêu mềm. Giặt tay để giữ hình in bền nhất.', 'M (Dưới 1m65), L (1m65-1m75), XL (Trên 1m75).', 0, 0, 24, 'Local Brand Vn'),
(8, 'Kính mát Gucci Aviator', 'kinh-mat-gucci-aviator', 'GC-KM-008', 'Kính mát nam nữ phong cách phi công sành điệu cực ngầu.', 'Gọng hợp kim Titan nhẹ. Lau bằng khăn microfiber mỏng chuyên dụng.', 'Freesize, thiết kế phù hợp với phần lớn khuôn mặt Á-Âu.', 0, 0, 22, 'Gucci'),
(9, 'Quần jean nam Local Brand Straight', 'quan-jean-nam-local-brand', 'LB-QJ-009', 'Quần jean nam ống suông tôn vóc dáng, cực kỳ dễ phối đồ.', 'Vải raw denim, đứng form. Nên lộn trái giặt nước muối lần đầu để tránh phai.', 'Size 29-34. Bảng size chi tiết dựa trên vòng eo và độ dài chân.', 0, 0, 24, 'Local Brand Vn'),
(10, 'Váy đầm dự tiệc Chanel Haute', 'vay-dam-du-tiec-chanel', 'CN-VD-010', 'Váy đầm ren quyến rũ cho phái đẹp trong các buổi tiệc sang trọng.', 'Ren cao cấp và lụa lót. Cần giặt tay nhẹ hoặc gửi hấp khô.', 'Size 34-38. Eo 60-70cm tương ứng XS, S, M.', 0, 0, 23, 'Chanel'),
(11, 'Balo thể thao Nike Vapor', 'balo-the-thao-nike-vapor', 'NK-BL-011', 'Balo thể thao đa năng chống thấm nước, nhiều ngăn chứa đồ tiện dụng.', 'Chất liệu dù tổng hợp kháng nước. Xịt qua nước hoặc lau bọt mịn.', 'Freesize, có sức chứa tối đa thiết bị cỡ 15inch.', 0, 0, 20, 'Nike'),
(12, 'Áo sơ mi nam Local Brand Basic', 'ao-so-mi-nam-local-brand', 'LB-SM-012', 'Áo sơ mi oxford màu trơn basic, chất liệu mềm mại thoáng khí.', 'Vải oxford mềm, ít nhăn. Ủi nóng ở nhiệt độ trung bình.', 'Form slim fit Hàn Quốc (S, M, L, XL - Phù hợp 50kg đến 80kg).', 0, 0, 24, 'Local Brand Vn'),
(13, 'Giày sneaker nam Adidas Stan Smith', 'adidas-stan-smith', 'AD-SS-013', 'Giày sneaker da trắng truyền thống, biểu tượng phong cách mãi mãi.', 'Da nhẵn, đế cao su nguyên khối. Lau dễ dàng bằng bọt tẩy giày.', 'Form khá rộng so với các bên. Cân nhắc down đi 0.5 - 1 size.', 0, 0, 21, 'Adidas'),
(14, 'Túi đeo chéo Local Brand Mini', 'tui-deo-cheo-local-brand', 'LB-TX-014', 'Túi chéo nam nữ vải dù siêu nhẹ, chống nước nhẹ gọn gàng.', 'Polyester 100%. Phơi râm. Không dùng nhiệt ủi hay sấy khô.', 'Đựng vừa các dòng điện thoại cỡ bằng hoặc dưới 6.7 inch. Đựng ví nam/nữ.', 0, 0, 24, 'Local Brand Vn'),
(15, 'Quần tây nam Local Brand Office', 'quan-tay-nam-local-brand', 'LB-QT-015', 'Quần tây form slimfit sang trọng, chất vải sẹc phối mềm mượt.', 'Vải tuyết mưa, mát vào mùa hè êm vào mùa đông. Giặt tay/máy chế độ nhẹ.', 'Size 28 dến 33 - Chọn vừa khít với vòng bụng.', 0, 0, 24, 'Local Brand Vn'),
(16, 'Đồng hồ nữ Gucci G-Timeless', 'dong-ho-nu-gucci', 'GC-DH-016', 'Đồng hồ nữ sang trọng dây da, mặt kính chống trầy xước.', 'Dây da cao cấp, mặt kính sapphire. Tránh tiếp xúc quá mạnh với nước sâu.', 'Đường kính mặt 27mm. Dây dài Freesize (có thể đục lỗ thêm).', 0, 0, 22, 'Gucci'),
(17, 'Áo sơ mi lụa nữ Chanel', 'ao-so-mi-lua-nu-chanel', 'CN-SM-017', 'Áo sơ mi lụa tơ tằm mềm mại thanh lịch, đậm chất tiểu thư sang chảnh.', '100% Tơ lụa siêu mỏng nhẹ. Chỉ được giặt tay hoặc giặt khô. Không ủi cháy, không vắt.', 'Xếp size: 34, 36, 38 tùy ngực người mặc.', 0, 0, 23, 'Chanel'),
(18, 'Quần Kaki nữ Local Brand Skinny', 'quan-kaki-nu-local-brand', 'LB-QK-018', 'Quần kaki nữ ôm sát chân siêu hách dáng, độ co giãn cực kỳ tốt.', 'Vải đũi kaki dệt co giãn sợi Spandex. Không sử dụng thuốc tẩy rửa.', 'S, M, L. Phù hợp các size ống quần nhỏ dành cho nữ eo 60-70cm.', 0, 0, 24, 'Local Brand Vn'),
(19, 'Áo thun nữ Local Brand Croptop', 'ao-thun-nu-local-brand-croptop', 'LB-ATN-019', 'Áo thun croptop nữ cổ vuông quyến rũ năng động cho mùa hè rực rỡ.', 'Cotton thoáng mát co giãn nhẹ. Thích hợp đi chơi, thể thao.', 'Free-size. Phù hợp với cỡ cân nặng nhỏ hơn <55kg.', 0, 0, 24, 'Local Brand Vn'),
(20, 'Giày đá bóng mặt cỏ thiên nhiên Nike Mercurial', 'giay-da-bong-nike-mercurial', 'NK-BD-020', 'Giày bóng đá đinh cao mặt cỏ thật, cho bạn lướt mượt trên sân.', 'Thân giày phủ da nhựa nhân tạo ôm khít chân. Đế đinh lớn. Lau khô sau khi đá.', 'Cần mua tăng 0.5 hoặc 1 size so với giày bình thường.', 0, 0, 20, 'Nike');

INSERT INTO product_category_assignment (product_id, category_id) VALUES
(1, 1), (1, 2), (1, 19), (1, 20), -- id 19: Giày dép, id 20: Nike
(2, 1), (2, 7), (2, 20),
(3, 1), (3, 2), (3, 19), (3, 21), -- id 21: Adidas
(4, 1), (4, 5), (4, 21),
(5, 2), (5, 15), (5, 22), -- id 22: Gucci
(6, 2), (6, 13), (6, 23), -- id 23: Chanel
(7, 1), (7, 2), (7, 5), (7, 11), (7, 24), -- id 24: Local Brand Vn
(8, 1), (8, 2), (8, 3), (8, 17), (8, 22),
(9, 1), (9, 8), (9, 24),
(10, 2), (10, 10), (10, 23),
(11, 1), (11, 2), (11, 3), (11, 16), (11, 20),
(12, 1), (12, 6), (12, 24),
(13, 1), (13, 2), (13, 19), (13, 21),
(14, 1), (14, 2), (14, 3), (14, 15), (14, 24),
(15, 1), (15, 9), (15, 24),
(16, 2), (16, 3), (16, 18), (16, 22),
(17, 2), (17, 12), (17, 23),
(18, 2), (18, 14), (18, 24),
(19, 2), (19, 11), (19, 24),
(20, 1), (20, 19), (20, 20);

INSERT INTO product_images (product_id, image_url, is_primary) VALUES
(1, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop', 1),
(2, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop', 1),
(3, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600&auto=format&fit=crop', 1),
(4, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600&auto=format&fit=crop', 1),
(5, 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=600&auto=format&fit=crop', 1),
(6, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop', 1),
(7, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600&auto=format&fit=crop', 1),
(8, 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=600&auto=format&fit=crop', 1),
(9, 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?q=80&w=600&auto=format&fit=crop', 1),
(10, 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=600&auto=format&fit=crop', 1),
(11, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop', 1),
(12, 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?q=80&w=600&auto=format&fit=crop', 1),
(13, 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?q=80&w=600&auto=format&fit=crop', 1),
(14, 'https://images.unsplash.com/photo-1590874103328-1ac48c45faa3?q=80&w=600&auto=format&fit=crop', 1),
(15, 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop', 1),
(16, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop', 1),
(17, 'https://images.unsplash.com/photo-1551799517-eb8f03cb5e6a?q=80&w=600&auto=format&fit=crop', 1),
(18, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600&auto=format&fit=crop', 1),
(19, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=600&auto=format&fit=crop', 1),
(20, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=600&auto=format&fit=crop', 1);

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
    subtotal DECIMAL(20,2) NOT NULL,
    tax_amount DECIMAL(20,2) DEFAULT 0,
    shipping_fee DECIMAL(20,2) DEFAULT 0,
    total_amount DECIMAL(20,2) NOT NULL,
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
    cost_price DECIMAL(20,2) NOT NULL,
    total_price DECIMAL(20,2) NOT NULL,
    actual_quantity INT,
    inspection_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (product_variant_id) REFERENCES product_variants(id),
    INDEX idx_poi_purchase_order (purchase_order_id),
    INDEX idx_poi_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 16. STOCK NOTIFICATIONS
-- =========================================
CREATE TABLE stock_notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    product_id BIGINT NOT NULL,
    variant_id BIGINT,
    status ENUM('PENDING', 'NOTIFIED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (variant_id) REFERENCES product_variants(id),
    INDEX idx_sn_email (email),
    INDEX idx_sn_product (product_id),
    INDEX idx_sn_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 17. INVENTORY AUDITS (KIỂM KÊ)
-- =========================================
CREATE TABLE inventory_audits (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    variant_id BIGINT,
    system_quantity INT NOT NULL,
    actual_quantity INT NOT NULL,
    discrepancy INT NOT NULL,
    reason TEXT,
    status ENUM('DRAFT', 'PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    staff_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (variant_id) REFERENCES product_variants(id),
    FOREIGN KEY (staff_id) REFERENCES users(id),
    INDEX idx_ia_product (product_id),
    INDEX idx_ia_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 18. INVENTORY MOVEMENTS (LỊCH SỬ KHO)
-- =========================================
CREATE TABLE inventory_movements (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    variant_id BIGINT,
    movement_type ENUM('IMPORT', 'EXPORT') NOT NULL,
    quantity INT NOT NULL,
    reason TEXT,
    staff_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (variant_id) REFERENCES product_variants(id),
    FOREIGN KEY (staff_id) REFERENCES users(id),
    INDEX idx_im_product (product_id),
    INDEX idx_im_type (movement_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- 19. SYSTEM CONFIGURATION (KEY-VALUE STORE)
-- =========================================
CREATE TABLE system_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    cfg_group VARCHAR(50) NOT NULL,
    cfg_key VARCHAR(100) NOT NULL,
    config_value LONGTEXT,
    value_type VARCHAR(20) DEFAULT 'STRING',
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cfg_group_key (cfg_group, cfg_key),
    INDEX idx_sc_cfg_group (cfg_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================
-- DATABASE SETUP COMPLETE
-- =========================================
