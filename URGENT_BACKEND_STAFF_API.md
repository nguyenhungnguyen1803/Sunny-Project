# ⚠️ URGENT: Backend API Required for Staff Orders

## 🚨 VẤN ĐỀ NGHIÊM TRỌNG

Hiện tại trang Staff Orders **KHÔNG hoạt động** vì:

### Vấn đề:
- ❌ Endpoint `/api/users/orders` chỉ trả về đơn hàng của **user đang login**
- ❌ Khi login với **STAFF account** → không có đơn hàng nào (vì staff không mua hàng)
- ❌ Frontend đang dùng endpoint sai cho staff

### Tại sao lại xảy ra:
Backend endpoint `/api/users/orders` được thiết kế cho **CUSTOMER** - chỉ trả về đơn hàng của chính họ.

**STAFF** cần thấy **TẤT CẢ đơn hàng** (hoặc đơn được assign), không phải chỉ đơn của mình.

---

## 🔥 CẦN LÀM NGAY

Backend team **BẮT BUỘC** phải implement endpoint mới:

### Endpoint Required: `GET /api/staff/orders`

```java
@RestController
@RequestMapping("/api/staff")
public class StaffOrderController {
    
    @GetMapping("/orders")
    public ResponseEntity<?> getStaffOrders(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "ALL") String status,
        @RequestParam(required = false) String search,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
        Authentication authentication
    ) {
        // QUAN TRỌNG: Không filter theo user_id của staff
        // Trả về TẤT CẢ đơn hàng hoặc đơn được assign cho staff này
        
        Long staffId = getCurrentStaffId(authentication);
        
        // TODO: Get orders assigned to this staff OR all orders
        Page<Order> orders = orderService.getOrdersForStaff(
            staffId, 
            page, 
            size, 
            status, 
            search, 
            startDate, 
            endDate
        );
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "orders", orders.getContent(),
            "currentPage", page,
            "totalPages", orders.getTotalPages()
        ));
    }
    
    @GetMapping("/orders/{orderId}")
    public ResponseEntity<?> getStaffOrderDetail(
        @PathVariable Long orderId,
        Authentication authentication
    ) {
        // TODO: Kiểm tra staff có quyền xem đơn này không
        Order order = orderService.getOrderDetailForStaff(orderId);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "order", order
        ));
    }
    
    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
        @PathVariable Long orderId,
        @RequestBody Map<String, String> payload,
        Authentication authentication
    ) {
        String newStatus = payload.get("status");
        
        // TODO: Validate status transition
        // TODO: Check staff permission
        // TODO: Update order status
        
        orderService.updateOrderStatus(orderId, newStatus);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Cập nhật trạng thái thành công"
        ));
    }
}
```

---

## 📋 Response Format

### GET /api/staff/orders
```json
{
  "success": true,
  "orders": [
    {
      "id": 1,
      "orderNumber": "SUN-1770282655308-56CE2F",
      "shippingName": "Nguyễn Văn A",
      "shippingPhone": "0123456789",
      "shippingAddressText": "123 ABC Street, Ward, District, City",
      "status": "PROCESSING",
      "paymentMethod": "COD",
      "paymentStatus": "UNPAID",
      "totalAmount": 229000,
      "itemCount": 1,
      "createdAt": "2026-02-05T15:00:00"
    }
  ],
  "currentPage": 0,
  "totalPages": 1
}
```

### GET /api/staff/orders/{id}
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
    "subtotal": 200000,
    "shippingFee": 29000,
    "discountAmount": 0,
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
        "totalPrice": 200000
      }
    ]
  }
}
```

---

## 🚀 Business Logic

### Ai được xem đơn hàng?

**Option 1: Staff xem TẤT CẢ đơn hàng**
```java
// Không filter gì cả, trả về tất cả
List<Order> orders = orderRepository.findAll(pageable);
```

**Option 2: Staff chỉ xem đơn được assign**
```java
// Giả sử có field assignedStaffId trong Order
List<Order> orders = orderRepository.findByAssignedStaffId(staffId, pageable);
```

**Option 3: Staff xem theo khu vực/chi nhánh**
```java
// Giả sử có branch/region
List<Order> orders = orderRepository.findByBranch(staffBranch, pageable);
```

Hiện tại recommend **Option 1** (tất cả đơn) cho đơn giản.

---

## ✅ Checklist Implementation

- [ ] Tạo `StaffOrderController.java`
- [ ] Implement `GET /api/staff/orders`
- [ ] Implement `GET /api/staff/orders/{id}`
- [ ] Implement `PATCH /api/staff/orders/{id}/status`
- [ ] Add authorization check (role = STAFF)
- [ ] Test với Postman/Insomnia
- [ ] Response format đúng như spec
- [ ] Thông báo frontend team để update code

---

## 🔧 Frontend Update (sau khi backend xong)

File: `frontend/src/app/pages/staff/StaffOrderPage.vue`

**Dòng ~192:** Uncomment này
```javascript
const response = await orderService.getStaffOrders(params);
```

**Xóa dòng này:**
```javascript
const response = await orderService.getOrders(...);
```

---

## ⏱️ Timeline

**Khẩn cấp:** Backend cần implement trong **1-2 giờ**

**Lý do:** Frontend đã hoàn thành 100%, chỉ thiếu API này

---

## 📞 Contact

Nếu có vấn đề khi implement, liên hệ ngay để support!

---

**Priority:** 🔴 **CRITICAL - BLOCKING**  
**Estimate:** 1-2 hours  
**Status:** ⏳ **PENDING BACKEND**
