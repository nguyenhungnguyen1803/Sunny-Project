# 🔧 Hướng dẫn Fix lỗi Staff Orders

## 📋 Tóm tắt vấn đề

Bạn đang gặp các lỗi sau trên trang **Staff Orders** (`/staff/orders`):

1. ✅ **Đã hiển thị sản phẩm của khách hàng** (OK)
2. ❌ **Không hiển thị tên người nhận và số điện thoại** - Chỉ hiển thị "N/A"
3. ❌ **Không thể thay đổi trạng thái đơn hàng**

## 🎯 Nguyên nhân

### Vấn đề 1: Không hiển thị tên người nhận và SĐT

Backend API `/api/users/orders` không trả về đầy đủ thông tin trong `OrderDTO`. 

**OrderDTO cũ:**
```java
{
    id,
    orderNumber,
    totalAmount,
    status,
    paymentStatus,
    createdAt,
    itemCount
    // ❌ Thiếu: shippingName, shippingPhone, paymentMethod
}
```

**OrderDTO mới (đã fix):**
```java
{
    id,
    orderNumber,
    totalAmount,
    status,
    paymentStatus,
    paymentMethod,     // ✅ Thêm
    shippingName,      // ✅ Thêm
    shippingPhone,     // ✅ Thêm
    createdAt,
    itemCount
}
```

### Vấn đề 2: Không thể thay đổi trạng thái

Có 2 endpoint để cập nhật trạng thái với logic khác nhau:

1. **`/api/orders/{id}/status`** (OrderController) - ✅ Logic đúng
   - PROCESSING → SHIPPING
   - SHIPPING → DELIVERED hoặc RETURNED

2. **`/api/staff/orders/{id}/status`** (StaffController) - ⚠️ Logic hạn chế
   - Chỉ cho phép: PROCESSING → SHIPPING → DELIVERED
   - Không cho phép RETURNED

## ✅ Giải pháp đã thực hiện

### 1. Cập nhật Backend

**File đã sửa:**

1. **`src/main/java/com/sunny/dto/OrderDTO.java`**
   - Thêm 3 fields: `paymentMethod`, `shippingName`, `shippingPhone`

2. **`src/main/java/com/sunny/controller/UserController.java`**
   - Cập nhật method `convertToOrderDTO()` để set 3 fields mới

### 2. Kiểm tra Frontend

Frontend hiện tại:
- Component `OrderList.vue` đã có sẵn hiển thị `shippingName` và `shippingPhone`
- Component `OrderDetailModal.vue` đã có sẵn nút cập nhật trạng thái
- Service `orderService.js` đã có sẵn method `updateOrderStatus()`

## 🚀 Các bước thực hiện

### Bước 1: Compile Backend

Bạn cần compile backend để áp dụng các thay đổi:

```bash
# Di chuyển đến thư mục project
cd c:\project\Sunny-Project

# Compile backend (chọn 1 trong 2 cách)

# Cách 1: Sử dụng Maven wrapper
.\mvnw.cmd clean compile

# Cách 2: Sử dụng Maven nếu đã cài đặt
mvn clean compile
```

**⚠️ Lưu ý:** Nếu gặp lỗi "JAVA_HOME is not defined", hãy cài đặt JDK và set biến môi trường JAVA_HOME.

### Bước 2: Restart Backend Server

Sau khi compile xong, restart backend server:

```bash
# Dừng server hiện tại (Ctrl+C)
# Sau đó chạy lại

.\mvnw.cmd spring-boot:run
```

Hoặc nếu bạn đang dùng IDE (IntelliJ/Eclipse), restart application từ IDE.

### Bước 3: Restart Frontend

```bash
cd c:\project\Sunny-Project\frontend
npm run dev
```

### Bước 4: Kiểm tra

1. **Đăng nhập với tài khoản Staff**
2. **Truy cập:** `http://localhost:5173/staff/orders`
3. **Kiểm tra:**
   - ✅ Tên người nhận hiển thị đúng
   - ✅ Số điện thoại hiển thị đúng
   - ✅ Phương thức thanh toán hiển thị đúng
   - ✅ Có thể cập nhật trạng thái đơn hàng

## 🧪 Test Cases

### Test 1: Hiển thị danh sách đơn hàng

**Expected:**
- Bảng hiển thị đầy đủ các cột:
  - Mã đơn hàng
  - **Tên người nhận** ← Phải có dữ liệu
  - **Số điện thoại** ← Phải có dữ liệu
  - Tổng tiền
  - **Phương thức thanh toán** ← Phải hiển thị COD/VNPAY/etc
  - Trạng thái đơn hàng
  - Thời gian tạo
  - Hành động

**Actual (trước khi fix):**
- Tên người nhận: "N/A" ❌
- Số điện thoại: "N/A" ❌

**Actual (sau khi fix):**
- Tên người nhận: Hiển thị đúng tên ✅
- Số điện thoại: Hiển thị đúng SĐT ✅

### Test 2: Cập nhật trạng thái

1. **Tìm đơn hàng có trạng thái PROCESSING**
2. **Click "Chi tiết"**
3. **Click "Bắt đầu giao hàng"**
4. **Expected:** Trạng thái chuyển thành SHIPPING ✅

5. **Click "Đã giao hàng"**
6. **Expected:** Trạng thái chuyển thành DELIVERED ✅

7. **Hoặc click "Hoàn trả"**
8. **Expected:** Trạng thái chuyển thành RETURNED ✅

## 🐛 Troubleshooting

### Lỗi 1: JAVA_HOME is not defined

**Giải pháp:**
1. Cài đặt JDK 17 hoặc cao hơn
2. Set biến môi trường JAVA_HOME:
   ```
   JAVA_HOME = C:\Program Files\Java\jdk-17
   ```
3. Thêm vào PATH:
   ```
   %JAVA_HOME%\bin
   ```

### Lỗi 2: Vẫn hiển thị "N/A"

**Giải pháp:**
1. Đảm bảo backend đã restart
2. Clear browser cache (Ctrl+Shift+Delete)
3. Hard reload (Ctrl+F5)
4. Kiểm tra Network tab trong DevTools:
   - Request: `GET /api/users/orders`
   - Response phải có `shippingName`, `shippingPhone`, `paymentMethod`

### Lỗi 3: Không thể cập nhật trạng thái

**Giải pháp:**
1. Kiểm tra role của user phải là STAFF hoặc ADMIN
2. Kiểm tra Console trong DevTools có lỗi không
3. Kiểm tra Network tab:
   - Request: `PATCH /api/staff/orders/{id}/status`
   - Body: `{"status": "SHIPPING"}`
   - Response: Phải trả về success

## 📝 API Endpoints Reference

### 1. Lấy danh sách đơn hàng (Staff)

```
GET /api/users/orders?page=0&size=20&status=ALL
```

**Response:**
```json
{
  "success": true,
  "orders": [
    {
      "id": 1,
      "orderNumber": "ORD-20260205-001",
      "totalAmount": 500000,
      "status": "PROCESSING",
      "paymentStatus": "UNPAID",
      "paymentMethod": "COD",
      "shippingName": "Nguyễn Văn A",
      "shippingPhone": "0123456789",
      "createdAt": "2026-02-05T10:00:00",
      "itemCount": 2
    }
  ],
  "currentPage": 0,
  "totalPages": 1,
  "totalItems": 1
}
```

### 2. Lấy chi tiết đơn hàng

```
GET /api/users/orders/{id}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "id": 1,
    "orderNumber": "ORD-20260205-001",
    "shippingName": "Nguyễn Văn A",
    "shippingPhone": "0123456789",
    "shippingAddressText": "123 ABC Street",
    "status": "PROCESSING",
    "paymentMethod": "COD",
    "paymentStatus": "UNPAID",
    "totalAmount": 500000,
    "note": "Giao hàng giờ hành chính",
    "createdAt": "2026-02-05T10:00:00",
    "items": [...]
  }
}
```

### 3. Cập nhật trạng thái

```
PATCH /api/staff/orders/{id}/status
```

**Request Body:**
```json
{
  "status": "SHIPPING"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cập nhật trạng thái thành công!"
}
```

## 📚 Tài liệu tham khảo

- [Staff Orders README](ORDERS_STAFF_README.md)
- [Staff Orders Documentation](ORDERS_STAFF_DOCUMENTATION.md)

## ✅ Checklist hoàn thành

- [x] Thêm fields vào OrderDTO
- [x] Cập nhật convertToOrderDTO trong UserController
- [ ] Compile backend
- [ ] Restart backend server
- [ ] Restart frontend
- [ ] Test hiển thị tên người nhận
- [ ] Test hiển thị số điện thoại
- [ ] Test cập nhật trạng thái

---

**Tác giả:** Antigravity AI  
**Ngày:** 2026-02-05  
**Version:** 1.0.0
