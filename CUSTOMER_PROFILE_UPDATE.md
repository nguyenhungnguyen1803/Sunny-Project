# Cập Nhật Customer Profile - Bootstrap Theme & Avatar Upload

## 📝 Tổng Quan

Đã cập nhật trang **My Profile** cho CUSTOMER (đường dẫn `/account/profile`) với:
✅ Giao diện Bootstrap theo màu chủ đề Sunny (#FB8C00)
✅ Avatar upload cho LOCAL users
✅ Avatar display cho GOOGLE users
✅ Thêm field số điện thoại

## 🎯 File Đã Thay Đổi

### Backend
1. **`sunny_db.sql`** - line 26
   - Thay đổi: `avatar_url VARCHAR(255)` → `avatar_url LONGTEXT`
   
2. **`src/main/java/com/sunny/entity/User.java`** - line 43
   - Thêm: `columnDefinition = "LONGTEXT"` cho avatarUrl
   
3. **`src/main/java/com/sunny/dto/UpdateProfileRequest.java`**
   - Thêm field: `private String avatarUrl;`
   
4. **`src/main/java/com/sunny/controller/UserController.java`** - method `updateProfile`
   - Thêm logic lưu avatarUrl

### Frontend  
5. **`frontend/src/app/components/profile/MyProfile.vue`** - MAJOR REWRITE
   - Converted sang Bootstrap design
   - Thêm avatar upload functionality
   - Thêm phone number field
   - UI/UX improvements

## 🚀 Tính Năng

### 1. Avatar Management

#### **LOCAL Users:**
- Button "Tải ảnh lên" để upload ảnh
- Button "Xóa ảnh" để remove avatar
- Validation:
  - Chỉ chấp nhận file ảnh (JPG, PNG, GIF)
  - Tối đa 2MB
- Auto convert sang base64
- Preview realtime

#### **GOOGLE Users:**
- Hiển thị avatar từ Google account
- Badge màu đỏ với icon Google
- Alert "Avatar từ tài khoản Google"
- Không cho phép upload/thay đổi

### 2. Form Fields
- **Họ** (First Name) - BẮT BUỘC
- **Tên** (Last Name) - BẮT BUỘC
- **Email** - KHÔNG THỂ THAY ĐỔI (disabled)
- **Số điện thoại** - KHÔNG BẮT BUỘC

### 3. Giao diện Bootstrap
- Card design với shadow
- Input groups với Bootstrap icons
- Button màu Sunny (#FB8C00)
- Hover effects
- Responsive design
- Smooth transitions

## 🎨 Theme Colors

```css
--sunny-primary: #FB8C00 (Orange)
--sunny-hover: #F57C00 (Dark Orange)
```

### Avatar Styles:
- Border: 4px solid #FB8C00
- Size: 120px x 120px (desktop), 100px x 100px (mobile)
- Shadow: rgba(251, 140, 0, 0.3)
- Gradient placeholder: #FB8C00 → #F57C00

## 🔧 Cài Đặt

### Bước 1: Update Database

**Nếu database đã tồn tại**, chạy migration:
```bash
mysql -u root -p sunny_db < migration_avatar_update.sql
```

**Hoặc tạo lại database mới**:
```bash
mysql -u root -p < sunny_db.sql
```

### Bước 2: Restart Backend
```bash
cd c:\project\Sunny-Project
.\mvnw.cmd spring-boot:run
```

### Bước 3: Run Frontend
```bash
cd c:\project\Sunny-Project\frontend
npm run dev
```

## 💡 Sử Dụng

### Truy cập Profile Page:
1. Đăng nhập vào hệ thống
2. Vào `/account/profile` hoặc click "My Profile" từ sidebar
3. Click "Chỉnh sửa thông tin" để edit
4. Upload avatar (nếu là LOCAL user)
5. Cập nhật thông tin (họ, tên, số điện thoại)
6. Click "Lưu thay đổi"

### View Mode:
- Avatar tròn với border màu Sunny
- Provider badge (Google hoặc Local)
- Thông tin hiển thị trong các info cards
- Button "Chỉnh sửa thông tin" màu Sunny

### Edit Mode:
- Avatar preview với upload controls
- Form fields với icons
- Buttons: "Lưu thay đổi" (Sunny) và "Hủy" (gray)
- Loading states

## ⚙️ Technical Details

### Avatar Upload Flow:
```
User chọn file
  ↓
Validate size (≤2MB) & type (image/*)
  ↓
FileReader.readAsDataURL()
  ↓
Convert to base64
  ↓
Update profileForm.avatarUrl
  ↓
Submit form → API PUT /api/users/profile
  ↓
Backend save to database (LONGTEXT)
  ↓
Response with updated user
  ↓
Update store & localStorage
  ↓
Show success toast
```

### Base64 Format:
```
data:image/jpeg;base64,/9j/4AAQSkZJRg...
```

## 📱 Responsive Design

- **Desktop**: Avatar 120px, 2-column form (Họ | Tên)
- **Mobile**: Avatar 100px, 1-column form, stacked buttons

## ✅ Validation

| Field | Required | Rules |
|-------|----------|-------|
| Họ (First Name) | ✅ | Không được để trống |
| Tên (Last Name) | ✅ | Không được để trống |
| Email | ✅ | Không thể thay đổi |
| Số điện thoại | ❌ | Optional |
| Avatar | ❌ | ≤2MB, image files only |

## 🔒 Security

- Avatar chỉ cho phép file ảnh
- Size limit 2MB
- Base64 validation on backend
- Google users không thể thay đổi email và avatar

## 📋 Components Structure

```
AccountPage.vue (Layout)
  └── ProfileSidebar.vue
  └── MyProfile.vue ← UPDATED
      ├── Avatar Section
      │   ├── Avatar Preview
      │   ├── Upload Controls (LOCAL)
      │   └── Google Badge (GOOGLE)
      ├── Info Display (View Mode)
      └── Edit Form (Edit Mode)
```

## 🎁 Features Summary

✅ Bootstrap theme với màu Sunny
✅ Avatar upload cho LOCAL users  
✅ Avatar từ Google cho GOOGLE users
✅ Phone number field
✅ Responsive design
✅ Form validation
✅ Toast notifications
✅ Loading states
✅ Error handling
✅ LocalStorage sync
✅ Smooth animations
✅ Provider badges
✅ Icon support

---

**Đường dẫn:** `/account/profile`  
**Component:** `frontend/src/app/components/profile/MyProfile.vue`  
**API Endpoint:** `PUT /api/users/profile`

Created: 2026-01-29  
Author: Antigravity AI
