# Dự Án Sunny - E-commerce

Chào mừng đến với **Sunny**, một dự án thương mại điện tử (E-commerce) hiện đại được xây dựng với kiến trúc Full-stack mạnh mẽ. Dự án này cung cấp trải nghiệm mua sắm trực tuyến mượt mà cho khách hàng và bộ công cụ quản lý toàn diện cho quản trị viên.

## 🚀 Công Nghệ Sử Dụng

### Backend
- **Ngôn ngữ:** Java 17
- **Framework:** Spring Boot 4.0.1
- **Cơ sở dữ liệu:** MySQL
- **Bảo mật:** Spring Security (OAuth2 Client & Resource Server)
- **ORM:** Spring Data JPA
- **Công cụ:** Maven, Lombok

### Frontend
- **Framework:** Vue.js 3 (Composition API)
- **Build Tool:** Vite
- **Styling:** Bootstrap 5, CSS tùy chỉnh (Orange Theme)
- **Tiện ích:** Axios, Vue Router, Vue-Toastification

---

## 📊 Sơ Đồ Thực Thể (ERD)

Dưới đây là cấu trúc cơ sở dữ liệu của dự án Sunny:

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : "has"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ CART_ITEMS : "has"
    
    CATEGORIES ||--o{ PRODUCTS : "contains"
    CATEGORIES ||--o{ CATEGORIES : "sub-category"
    
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has variants"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has images"
    PRODUCTS ||--o{ REVIEWS : "receives"
    
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--|{ PAYMENTS : "tracks"
    
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "ordered"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "added to"

    USERS {
        long id PK
        string username
        string email
        string password
        string role
    }

    PRODUCTS {
        long id PK
        string name
        string sku
        decimal price
        decimal sale_price
        int stock_quantity
    }

    ORDERS {
        long id PK
        string order_number
        decimal total_amount
        string status
    }
```

---

## 🛠️ Hướng Dẫn Cài Đặt

### 1. Cơ Sở Dữ Liệu
1. Mở MySQL Workbench hoặc công cụ tương tự.
2. Chạy file `sunny_db.sql` để tạo database `sunny_db` và các table cần thiết.

### 2. Backend (Spring Boot)
1. Mở dự án bằng IntelliJ IDEA hoặc VS Code.
2. Cấu hình file `src/main/resources/application.properties` với thông tin MySQL của bạn (username/password).
3. Chạy ứng dụng từ file `SunnyApplication.java`.

### 3. Frontend (Vue.js)
1. Di chuyển vào thư mục `frontend`:
   ```bash
   cd frontend
   ```
2. Cài đặt các thư viện:
   ```bash
   npm install
   ```
3. Chạy môi trường phát triển:
   ```bash
   npm run dev
   ```

---

## ✨ Tính Năng Chính
- **Quản lý sản phẩm:** Phân loại theo danh mục, quản lý biến thể (size, color, stock).
- **Giỏ hàng & Danh sách yêu thích:** Lưu trữ linh hoạt, thông báo (toast) màu cam bắt mắt.
- **Hệ thống đơn hàng:** Theo dõi tình trạng đơn hàng, tích hợp thanh toán.
- **Bảo mật:** Phân quyền khách hàng (CUSTOMER) và quản trị viên (ADMIN/STAFF).

---

## 🎨 Tùy Chỉnh Giao Diện
Dự án sử dụng bộ màu đặc trưng **Orange Theme**:
- Primary: `#FB8C00` (Cam Sunny)
- Hover: `#F57C00`
- Toasts: Tông màu cam đồng bộ cho thông báo thành công.

---

### Liên hệ
Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ thông qua GitHub.
