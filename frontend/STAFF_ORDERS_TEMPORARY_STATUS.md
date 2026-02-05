# ⚠️ THÔNG BÁO QUAN TRỌNG - TẠM THỜI DÙNG API CUSTOMER

## 🔧 Tình trạng hiện tại

✅ **Frontend đã hoàn thành 100%**
⚠️ **Backend chưa có API cho staff**

## 📋 Giải pháp tạm thời

Hiện tại trang Staff Orders đang **tạm thời sử dụng API của customer** để test được ngay:

### API đang dùng tạm:
```
✅ GET /api/users/orders          - Lấy danh sách đơn hàng (CUSTOMER API)
✅ GET /api/users/orders/:id      - Chi tiết đơn hàng (CUSTOMER API)
⚠️ PATCH /api/staff/orders/:id/status - Cập nhật trạng thái (CHƯA TRIỂN KHAI)
```

### Files đã sửa:
- `StaffOrderPage.vue` - Dùng `orderService.getOrders()` thay vì `getStaffOrders()`
- `StaffOrderPage.vue` - Dùng `orderService.getOrderDetail()` thay vì `getStaffOrderDetail()`
- `StaffOrderPage.vue` - Xử lý fallback cho `updateOrderStatus()`

## 🎯 Hiện tại bạn có thể:

✅ **Xem danh sách đơn hàng**
- Login với tài khoản staff
- Truy cập `/staff/orders`
- Sẽ thấy TẤT CẢ đơn hàng trong hệ thống (chưa filter theo staff)

✅ **Tìm kiếm và lọc**
- Tìm kiếm theo mã đơn hàng
- Lọc theo trạng thái
- Lọc theo ngày

✅ **Xem chi tiết đơn hàng**
- Click "Chi tiết" để xem full thông tin
- Hiển thị đầy đủ: khách hàng, sản phẩm, thanh toán

✅ **In hóa đơn**
- Chức năng in hóa đơn hoạt động bình thường

⚠️ **Chưa thể cập nhật trạng thái**
- Nút cập nhật sẽ hiển thị lỗi: "Chức năng đang được phát triển"

## 🚀 Backend cần làm gì?

### 1. API lấy đơn hàng cho staff
```java
@GetMapping("/api/staff/orders")
public ResponseEntity<?> getStaffOrders(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "20") int size,
    @RequestParam(required = false) String status,
    @RequestParam(required = false) String search,
    @RequestParam(required = false) LocalDate startDate,
    @RequestParam(required = false) LocalDate endDate,
    Authentication authentication
) {
    // 1. Lấy staff ID từ authentication
    // 2. Chỉ lấy đơn hàng được assign cho staff này
    // 3. Apply các filter (status, date, search)
    //4. Phản hồi với pagination
    
    return ResponseEntity.ok(Map.of(
        "success", true,
        "orders", orders,
        "currentPage", page,
        "totalPages", totalPages
    ));
}
```

### 2. API chi tiết đơn hàng
```java
@GetMapping("/api/staff/orders/{orderId}")
public ResponseEntity<?> getStaffOrderDetail(
    @PathVariable Long orderId,
    Authentication authentication
) {
    // 1. Kiểm tra đơn hàng có được assign cho staff này không
    // 2. Nếu không -> 403 Forbidden
    // 3. Nếu có -> trả về chi tiết đầy đủ
    
    return ResponseEntity.ok(Map.of(
        "success", true,
        "order", orderDetail
    ));
}
```

### 3. API cập nhật trạng thái
```java
@PatchMapping("/api/staff/orders/{orderId}/status")
public ResponseEntity<?> updateOrderStatus(
    @PathVariable Long orderId,
    @RequestBody Map<String, String> payload,
    Authentication authentication
) {
    String newStatus = payload.get("status");
    
    // 1. Kiểm tra staff có quyền với đơn này không
    // 2. Validate status transition (PROCESSING->SHIPPING->DELIVERED/RETURNED)
    // 3. Cập nhật status
    // 4. Log lịch sử thay đổi
    
    return ResponseEntity.ok(Map.of(
        "success", true,
        "message", "Cập nhật thành công"
    ));
}
```

### 4. Response Format

**Danh sách đơn hàng:**
```json
{
  "success": true,
  "orders": [
    {
      "id": 1,
      "orderNumber": "SUN-1770282655308-56CE2F",
      "shippingName": "Nguyễn Văn A",
      "shippingPhone": "0123456789",
      "shippingAddressText": "123 ABC Street",
      "status": "PROCESSING",
      "paymentMethod": "COD",
      "totalAmount": 229000,
      "itemCount": 1,
      "createdAt": "2026-02-05T15:00:00"
    }
  ],
  "currentPage": 0,
  "totalPages": 1
}
```

**Chi tiết đơn hàng:**
```json
{
  "success": true,
  "order": {
    "id": 1,
    "orderNumber": "SUN-1770282655308-56CE2F",
    "shippingName": "Nguyễn Văn A",
    "shippingPhone": "0123456789",
    "shippingAddressText": "123 ABC Street",
    "note": "Giao giờ hành chính",
    "status": "PROCESSING",
    "paymentMethod": "COD",
    "paymentStatus": "UNPAID",
    "totalAmount": 229000,
    "createdAt": "2026-02-05T15:00:00",
    "items": [
      {
        "id": 1,
        "productName": "Áo thun nam",
        "sku": "SKU-001",
        "size": "L",
        "color": "Đen",
        "colorCode": "#000000",
        "quantity": 1,
        "totalPrice": 229000
      }
    ]
  }
}
```

## 🔄 Sau khi backend hoàn thành

### Bước 1: Test API với Postman
- Test 3 endpoints trên
- Đảm bảo response format đúng
- Test authorization

### Bước 2: Cập nhật Frontend
Mở file `StaffOrderPage.vue` và uncommenting các dòng đúng:

**Dòng ~189:** Bỏ comment và dùng lại
```javascript
// const response = await orderService.getStaffOrders(params);
```
và xóa dòng temporary

**Dòng ~253:** Bỏ comment và dùng lại  
```javascript
// const detailedOrder = await orderService.getStaffOrderDetail(order.id);
```

**Dòng ~277:** Xóa try-catch lồng nhau, chỉ giữ logic chính

### Bước 3: Test toàn bộ flow
1. Login staff
2. Xem danh sách (chỉ đơn của mình)
3. Xem chi tiết
4. Cập nhật trạng thái
5. In hóa đơn

## 📝 Ghi chú

### Tại sao dùng API customer tạm?
- Để test được UI ngay lập tức
- Đảm bảo frontend hoạt động trước
- Backend có thời gian develop chậm hơn

### Rủi ro hiện tại?
- Staff sẽ thấy TẤT CẢ đơn hàng, không chỉ đơn được assign
- Không có Authorization check
- Không thể cập nhật trạng thái

### Khi nào cần sửa lại?
- Ngay khi backend implement xong 3 endpoints
- Ước tính: 2-4 giờ code backend

## 📞 Liên hệ

Nếu có vấn đề:
1. Check console log
2. Check network tab
3. Đảm bảo đã login với role STAFF

---

**Cập nhật:** 2026-02-05  
**Status:** 🟡 Tạm thời dùng API Customer  
**Backend TODO:** Implement 3 staff APIs
