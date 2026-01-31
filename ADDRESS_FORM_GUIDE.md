# Form Địa Chỉ Quốc Tế - Hướng Dẫn Sử Dụng

## ✨ Tính Năng Đã Hoàn Thành

### 1. **Quốc Gia / Quốc Tịch**
✅ Hiển thị TẤT CẢ các quốc gia trên thế giới (~250 quốc gia)
- ✅ Sử dụng **REST Countries API** (https://restcountries.com)
- ✅ Hiển thị: Cờ + Tên quốc gia + Mã điện thoại
  - Ví dụ: 🇻🇳 Vietnam +84
  - Ví dụ: 🇺🇸 United States +1
- ✅ Tìm kiếm (search) theo tên hoặc mã điện thoại
- ✅ Tự động cập nhật mã vùng điện thoại khi chọn quốc gia

### 2. **Số Điện Thoại**
✅ Chia thành 2 phần riêng biệt:
- **Mã vùng quốc gia**: Tự động set từ quốc gia đã chọn (read-only)
- **Số điện thoại**: Người dùng nhập
✅ Validation theo quốc gia:
- Vietnam: 10 chữ số (bắt đầu 0 hoặc +84)
- US: 10 chữ số
- UK: 10-11 chữ số
- Các quốc gia khác: 7-15 chữ số

### 3. **Địa Chỉ Hành Chính (Vietnam)**
✅ Cascading Select phụ thuộc theo quốc gia
- ✅ **Tỉnh/Thành phố**: 63 tỉnh thành Vietnam
- ✅ **Quận/Huyện**: Chỉ hiển thị quận/huyện thuộc tỉnh đã chọn
- ✅ **Phường/Xã**: Chỉ hiển thị phường/xã thuộc quận đã chọn
- ✅ Sử dụng **Provinces Vietnam API** (https://provinces.open-api.vn)

### 4. **Địa Chỉ Chi Tiết**
✅ **Địa chỉ (addressLine1)**: Số nhà, tên đường (required)
✅ **Thông tin bổ sung (addressLine2)**: Tòa nhà, căn hộ, ghi chú giao hàng (optional)

### 5. **Mã Bưu Điện (Postal Code)**
✅ Validation theo quốc gia:
- US: ZIP Code (5 hoặc 9 chữ số)
- UK: Postcode format
- Vietnam: 6 chữ số
- Canada: A1A 1A1 format
- Các quốc gia khác: alphanumeric 3-10 ký tự

### 6. **UX/UI Thân Thiện**
✅ Tất cả dropdown có search
✅ Loading states cho từng dropdown
✅ Disable các field phụ thuộc cho đến khi field cha được chọn
✅ Clear button cho các input
✅ Responsive design (mobile-friendly)
✅ Theme màu cam Sunny (#FB8C00)

---

## 🎯 Cách Sử Dụng

### Đối với người dùng **Việt Nam**:
1. Chọn **Quốc gia**: "Vietnam +84"
   - Mã vùng tự động set: `+84`
2. Nhập **Số điện thoại**: `0912345678`
3. Chọn **Tỉnh/Thành phố**: Ví dụ "Hồ Chí Minh"
4. Chọn **Quận/Huyện**: Ví dụ "Quận 1"
5. Chọn **Phường/Xã**: Ví dụ "Phường Bến Nghé" (tùy chọn)
6. Nhập **Địa chỉ**: "123 Nguyễn Huệ"
7. Nhập **Thông tin bổ sung**: "Tòa nhà Saigon Centre, Tầng 5" (tùy chọn)
8. Nhập **Mã bưu điện**: "700000" (tùy chọn)

### Đối với người dùng **Quốc tế**:
1. Chọn **Quốc gia**: Ví dụ "United States +1"
   - Mã vùng tự động set: `+1`
2. Nhập **Số điện thoại**: `2125551234`
3. Nhập **City/State**: "New York"
4. Nhập **Province/Region**: "NY" (tùy chọn)
5. Nhập **Địa chỉ**: "123 Broadway"
6. Nhập **Thông tin bổ sung**: "Apt 4B" (tùy chọn)
7. Nhập **Mã bưu điện**: "10001"

---

## 🔧 Kiến Trúc Kỹ Thuật

### Files Created:
1. **locationService.js** - Service xử lý dữ liệu quốc gia và địa chỉ
2. **MyAddresses.vue** - Component form địa chỉ hoàn chỉnh

### APIs Sử Dụng:
1. **REST Countries API** (https://restcountries.com/v3.1/all)
   - Dữ liệu 250+ quốc gia
   - Cờ quốc gia, mã điện thoại, tiền tệ, region, etc.

2. **Vietnam Provinces API** (https://provinces.open-api.vn)
   - 63 tỉnh/thành phố
   - ~700 quận/huyện
   - ~11,000 phường/xã

### Caching Strategy:
- ✅ Countries: Cache permanently (không thay đổi thường xuyên)
- ✅ Vietnam Provinces: Cache permanently
- ✅ Districts & Wards: Load on-demand, cache trong session

### Data Flow:
```
1. User selects Country
   ↓
2. Phone code auto-updates
   ↓
3. If Vietnam → Load Provinces
   ↓
4. User selects Province
   ↓
5. Load Districts for that Province
   ↓
6. User selects District
   ↓
7. Load Wards for that District
```

---

## 📝 Database Schema (Backward Compatible)

Existing schema works perfectly! Form sẽ map như sau:

```javascript
{
  recipientName: "Nguyễn Văn A",
  phone: "+84 912345678",        // Mã vùng + số điện thoại
  addressLine1: "123 Nguyễn Huệ", // Số nhà, tên đường
  addressLine2: "Phường Bến Nghé, Tòa nhà ABC", // Phường + ghi chú
  city: "Hồ Chí Minh",            // Tỉnh/Thành phố
  state: "Quận 1",                // Quận/Huyện
  country: "Vietnam",             // Tên quốc gia
  postalCode: "700000"            // Mã bưu điện
}
```

---

## ✅ Testing Checklist

- [ ] Chọn Vietnam → Provinces load
- [ ] Chọn Province → Districts load
- [ ] Chọn District → Wards load
- [ ] Chọn US → Generic City/State fields hiển thị
- [ ] Phone validation cho Vietnam (10 digits)
- [ ] Phone validation cho US (10 digits)
- [ ] Postal code validation
- [ ] Search trong country dropdown
- [ ] Search trong province/district/ward dropdown
- [ ] Save address → Phone number lưu với mã vùng
- [ ] Edit address → Fields restore đúng
- [ ] Responsive trên mobile
- [ ] Set default address
- [ ] Delete address

---

Developed with ❤️ for Sunny Project
