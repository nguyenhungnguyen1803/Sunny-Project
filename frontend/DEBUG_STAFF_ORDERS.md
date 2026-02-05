# 🐛 DEBUG GUIDE - Staff Orders Not Showing

## Vấn đề hiện tại
- ✅ Customer page (`/account/orders`) hiển thị đơn hàng OK
- ❌ Staff page (`/staff/orders`) KHÔNG hiển thị đơn hàng

## Các bước debug

### Bước 1: Mở Console (F12)
1. Mở trang `/staff/orders`
2. Nhấn **F12** để mở DevTools
3. Chuyển sang tab **Console**
4. Refresh lại trang (F5)
5. Xem có log nào xuất hiện không:
   - `Staff Orders Response: {...}`
   - `Orders loaded: X orders`

### Bước 2: Check Network Tab
1. Vẫn ở DevTools, chuyển sang tab **Network**
2. Filter: `orders`
3. Refresh trang
4. Tìm request đến `/api/users/orders`
5. Click vào request đó
6. Xem tab **Response** - có data không?

### Bước 3: Check Vue DevTools (nếu có)
1. Mở Vue DevTools extension
2. Tìm component `StaffOrderPage`
3. Xem state:
   - `orders` - có data không?
   - `filteredOrders` - có data không?
   - `loading` - có false chưa?

## Các lỗi thường gặp

### Lỗi 1: API không trả về đúng format
**Triệu chứng:** Console log `Unexpected response format: {...}`

**Giải pháp:**
- Check response structure
- So sánh với trang customer

### Lỗi 2: Filter đang lọc hết data
**Triệu chứng:** `orders.value` có data nhưng `filteredOrders` rỗng

**Giải pháp:**
- Check `statusFilter` = 'ALL'
- Check `searchQuery` = ''
- Thử click tab "Tất cả"

### Lỗi 3: Loading mãi không dừng
**Triệu chứng:** Spinner quay mãi

**Giải pháp:**
- Check console có lỗi API không
- Check Network tab có request fail không

### Lỗi 4: CORS hoặc Auth
**Triệu chứng:** Console có lỗi 401, 403

**Giải pháp:**
- Đảm bảo đã login đúng account staff
- Check cookies có token không

## Thông tin cần gửi cho tôi

Nếu vẫn lỗi, hãy gửi cho tôi:

1. **Screenshot Console tab** - toàn bộ logs
2. **Screenshot Network tab** - request `/api/users/orders` và response
3. **Screenshot trang** - hiển thị empty state
4. **URL hiện tại** - đảm bảo đang ở `/staff/orders`

## Quick Fix

Nếu muốn test xem có data không, thêm dòng này vào Console:

```javascript
// Copy paste vào Console tab
console.log('Current orders:', window.__VUE_DEVTOOLS_GLOBAL_HOOK__.apps[0]._instance.proxy.$root.$children[0].$children[0].orders)
```

Nếu xuất hiện array có data → vấn đề ở UI  
Nếu array rỗng → vấn đề ở API/logic lấy data

---

**Làm theo các bước trên và cho tôi biết kết quả nhé!** 🔍
