# Tài liệu tổng quan - Component Orders cho Nhân viên

## 📦 Tổng quan dự án

Đã xây dựng hệ thống quản lý đơn hàng hoàn chỉnh cho nhân viên với các tính năng:

- ✅ Xem danh sách đơn hàng được giao
- ✅ Tìm kiếm và lọc đơn hàng
- ✅ Xem chi tiết đơn hàng
- ✅ Cập nhật trạng thái đơn hàng
- ✅ In hóa đơn giao hàng
- ✅ Giao diện responsive và hiện đại
- ✅ Nhân viên không thể chỉnh sửa giá tiền hoặc tạo đơn mới

## 📁 Cấu trúc File

### 1. Services (API Layer)
**File:** `frontend/src/services/orderService.js`

Đã mở rộng với các phương thức dành cho staff:
- `getStaffOrders(params)` - Lấy danh sách đơn hàng với bộ lọc
- `getStaffOrderDetail(orderId)` - Lấy chi tiết đơn hàng
- `updateOrderStatus(orderId, status)` - Cập nhật trạng thái đơn hàng

### 2. Components

#### a. OrderStatusBadge.vue
**Path:** `frontend/src/app/components/staff/OrderStatusBadge.vue`

**Mục đích:** Hiển thị badge trạng thái đơn hàng với màu sắc phù hợp

**Trạng thái hỗ trợ:**
- PROCESSING (Vàng) - Chờ lấy hàng
- SHIPPING (Xanh dương) - Đang giao hàng
- DELIVERED (Xanh lá) - Đã giao hàng
- RETURNED (Đỏ) - Đã hoàn trả
- PENDING (Xám) - Chờ xử lý
- CANCELLED (Đỏ đậm) - Đã hủy

**Props:**
- `status` (String, required) - Trạng thái đơn hàng

#### b. OrderList.vue
**Path:** `frontend/src/app/components/staff/OrderList.vue`

**Mục đích:** Hiển thị danh sách đơn hàng dạng table

**Tính năng:**
- Hiển thị thông tin đơn hàng: mã đơn, khách hàng, số điện thoại, tổng tiền, phương thức thanh toán, trạng thái, thời gian
- Loading state với spinner
- Empty state khi không có đơn hàng
- Responsive design
- Nút hành động: Xem chi tiết và Cập nhật trạng thái

**Props:**
- `orders` (Array) - Danh sách đơn hàng
- `loading` (Boolean) - Trạng thái loading

**Emits:**
- `viewDetail(order)` - Click xem chi tiết
- `updateStatus(order)` - Click cập nhật trạng thái

#### c. OrderDetailModal.vue
**Path:** `frontend/src/app/components/staff/OrderDetailModal.vue`

**Mục đích:** Modal hiển thị chi tiết đơn hàng đầy đủ

**Các phần trong modal:**

1. **Thông tin khách hàng:**
   - Tên người nhận
   - Số điện thoại
   - Địa chỉ giao hàng
   - Ghi chú khách hàng

2. **Danh sách sản phẩm:**
   - Tên sản phẩm
   - SKU
   - Size
   - Màu sắc
   - Số lượng

3. **Thông tin thanh toán:**
   - Phương thức thanh toán
   - Trạng thái thanh toán
   - Tổng tiền COD

4. **Nút chức năng:**
   - In hóa đơn giao hàng
   - Cập nhật trạng thái (theo quy tắc)

**Props:**
- `isOpen` (Boolean) - Trạng thái mở/đóng modal
- `order` (Object) - Đối tượng đơn hàng

**Emits:**
- `close()` - Đóng modal
- `updateStatus(order, newStatus)` - Cập nhật trạng thái
- `printInvoice(order)` - In hóa đơn

**Quy tắc cập nhật trạng thái:**
- PROCESSING → SHIPPING (Bắt đầu giao hàng)
- SHIPPING → DELIVERED (Đã giao hàng)
- SHIPPING → RETURNED (Hoàn trả)

### 3. Main Page

#### StaffOrderPage.vue
**Path:** `frontend/src/app/pages/staff/StaffOrderPage.vue`

**Mục đích:** Trang chính quản lý đơn hàng cho nhân viên

**Các phần chính:**

1. **Header:**
   - Tiêu đề trang
   - Thống kê nhanh: Tổng đơn, Chờ lấy, Đang giao

2. **Bộ lọc:**
   - Tìm kiếm theo mã đơn hàng
   - Lọc theo trạng thái (ALL, PROCESSING, SHIPPING, DELIVERED, RETURNED)
   - Lọc theo khoảng ngày (từ ngày - đến ngày)
   - Nút đặt lại bộ lọc

3. **Danh sách đơn hàng:**
   - Sử dụng component OrderList
   - Hiển thị loading state
   - Hiển thị empty state

4. **Phân trang:**
   - Nút Trước/Sau
   - Hiển thị trang hiện tại/tổng số trang

5. **Modal chi tiết:**
   - Sử dụng component OrderDetailModal
   - Xem chi tiết đơn hàng
   - Cập nhật trạng thái
   - In hóa đơn

6. **Toast Notifications:**
   - Thông báo thành công/lỗi
   - Tự động biến mất sau 4 giây

**State Management:**
```javascript
const orders = ref([])              // Danh sách đơn hàng
const loading = ref(false)          // Trạng thái loading
const searchQuery = ref('')         // Từ khóa tìm kiếm
const statusFilter = ref('ALL')     // Bộ lọc trạng thái
const startDate = ref('')           // Ngày bắt đầu
const endDate = ref('')             // Ngày kết thúc
const currentPage = ref(1)          // Trang hiện tại
const pageSize = ref(20)            // Số đơn mỗi trang
const showDetailModal = ref(false)  // Hiển thị modal
const selectedOrder = ref(null)     // Đơn hàng được chọn
```

**Chức năng chính:**
- `fetchOrders()` - Tải danh sách đơn hàng từ API
- `handleSearch()` - Tìm kiếm client-side
- `handleFilterChange()` - Thay đổi bộ lọc
- `resetFilters()` - Đặt lại bộ lọc
- `changePage(page)` - Chuyển trang
- `handleViewDetail(order)` - Xem chi tiết
- `handleUpdateStatus(order, newStatus)` - Cập nhật trạng thái
- `handlePrintInvoice(order)` - In hóa đơn
- `showToast(message, type)` - Hiển thị thông báo

## 🎨 Thiết kế UI/UX

### Màu sắc trạng thái
- **PROCESSING**: Vàng (#f59e0b) - Chờ lấy hàng
- **SHIPPING**: Xanh dương (#3b82f6) - Đang giao hàng
- **DELIVERED**: Xanh lá (#22c55e) - Đã giao hàng
- **RETURNED**: Đỏ (#ef4444) - Đã hoàn trả

### Đặc điểm thiết kế
- ✨ Gradient backgrounds
- 🎯 Modern card layouts
- 📱 Fully responsive
- 🎭 Smooth animations
- 🌈 Color-coded status badges
- 💫 Hover effects
- 🔔 Toast notifications

## 🔒 Quyền hạn nhân viên

### Được phép:
✅ Xem danh sách đơn hàng được giao
✅ Xem chi tiết đơn hàng
✅ Cập nhật trạng thái đơn hàng (theo quy tắc)
✅ In hóa đơn giao hàng
✅ Tìm kiếm và lọc đơn hàng

### Không được phép:
❌ Chỉnh sửa giá tiền
❌ Tạo đơn hàng mới
❌ Xóa đơn hàng
❌ Chỉnh sửa thông tin khách hàng
❌ Thay đổi sản phẩm trong đơn

## 🔄 Quy trình cập nhật trạng thái

```
PENDING
    ↓
PROCESSING (Chờ lấy hàng)
    ↓
SHIPPING (Đang giao hàng)
    ↓
    ├─→ DELIVERED (Đã giao hàng)
    └─→ RETURNED (Hoàn trả)
```

## 📱 Responsive Breakpoints

- **Desktop**: > 1024px - Full layout
- **Tablet**: 768px - 1024px - Adjusted layout
- **Mobile**: < 768px - Stacked layout, scrollable table

## 🖨️ Chức năng in hóa đơn

Khi click "In hóa đơn giao hàng", hệ thống sẽ:
1. Tạo HTML hóa đơn với đầy đủ thông tin
2. Mở cửa sổ in mới
3. Tự động kích hoạt dialog in của trình duyệt
4. Hóa đơn bao gồm:
   - Mã đơn hàng và ngày tạo
   - Thông tin người nhận
   - Danh sách sản phẩm chi tiết
   - Thông tin thanh toán
   - Tổng tiền

## 🚀 Cách sử dụng

### 1. Routing
Trang đã được cấu hình trong router tại:
`/staff/orders`

### 2. Access Control
Chỉ nhân viên có role `STAFF` mới truy cập được:
```javascript
{
  path: '/staff/orders',
  name: 'StaffOrders',
  component: () => import('../pages/staff/StaffOrderPage.vue'),
  meta: { requiresAuth: true, role: 'STAFF' }
}
```

### 3. API Endpoints (Backend cần implement)

```
GET  /api/staff/orders          - Lấy danh sách đơn hàng
     Query params:
     - page: số trang (0-indexed)
     - size: số lượng mỗi trang
     - status: trạng thái (ALL/PROCESSING/SHIPPING/DELIVERED/RETURNED)
     - search: từ khóa tìm kiếm
     - startDate: ngày bắt đầu
     - endDate: ngày kết thúc

GET  /api/staff/orders/:id      - Lấy chi tiết đơn hàng

PATCH /api/staff/orders/:id/status - Cập nhật trạng thái
      Body: { "status": "SHIPPING" }
```

### 4. Response Format

**List Orders:**
```json
{
  "content": [...],
  "totalElements": 100,
  "totalPages": 5,
  "size": 20,
  "number": 0
}
```

hoặc đơn giản:
```json
[...]
```

**Order Detail:**
```json
{
  "id": 123,
  "orderNumber": "ORD-123",
  "shippingName": "Nguyễn Văn A",
  "shippingPhone": "0123456789",
  "shippingAddress": "123 ABC Street",
  "shippingAddressText": "123 ABC Street, Ward, District, City",
  "status": "PROCESSING",
  "paymentMethod": "COD",
  "paymentStatus": "UNPAID",
  "totalAmount": 500000,
  "note": "Giao hàng giờ hành chính",
  "createdAt": "2026-02-05T10:00:00",
  "orderItems": [
    {
      "id": 1,
      "productName": "Áo thun nam",
      "sku": "SKU-001",
      "size": "L",
      "color": "Đen",
      "colorCode": "#000000",
      "quantity": 2
    }
  ]
}
```

## 📝 Notes

1. **Performance**: Sử dụng pagination để tránh tải quá nhiều dữ liệu
2. **Search**: Tìm kiếm được thực hiện client-side để giảm tải server
3. **Validation**: Chỉ cho phép cập nhật trạng thái theo quy tắc
4. **Print**: Sử dụng window.open để in, cần popup không bị block
5. **Responsive**: Table có thể scroll ngang trên mobile

## 🐛 Troubleshooting

### Modal không hiển thị
- Kiểm tra z-index của modal (hiện tại: 10000)
- Đảm bảo backdrop không bị che bởi element khác

### Print không hoạt động
- Cho phép popup trong trình duyệt
- Kiểm tra console để xem lỗi

### API không trả về dữ liệu
- Kiểm tra backend đã implement endpoints chưa
- Kiểm tra authentication/authorization
- Xem network tab trong DevTools

## ✅ Checklist triển khai Backend

- [ ] Tạo endpoint GET /api/staff/orders với pagination và filter
- [ ] Tạo endpoint GET /api/staff/orders/:id cho chi tiết
- [ ] Tạo endpoint PATCH /api/staff/orders/:id/status
- [ ] Implement authorization - chỉ STAFF role
- [ ] Validate status transitions
- [ ] Đảm bảo staff chỉ xem được đơn hàng được giao cho mình
- [ ] Test tất cả endpoints

## 🎯 Future Enhancements

- [ ] Thêm real-time updates với WebSocket
- [ ] Thêm export Excel cho danh sách đơn hàng
- [ ] Thêm filter theo nhân viên (cho admin)
- [ ] Thêm thống kê chi tiết hơn
- [ ] Thêm tính năng gửi SMS/Email cho khách hàng
- [ ] Thêm lịch sử thay đổi trạng thái
- [ ] Thêm tính năng assign đơn hàng cho nhân viên khác

---

**Tạo bởi:** Antigravity AI  
**Ngày:** 2026-02-05  
**Version:** 1.0.0
