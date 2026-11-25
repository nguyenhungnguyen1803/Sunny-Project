# Seame

Web bán hàng thời trang. Viết lại từ [Sunny-Project](https://github.com/nguyenhungnguyen1803/Sunny-Project)
(Spring Boot + MySQL + Vue) sang **Next.js (App Router) + TypeScript + Supabase**, giữ nguyên nghiệp vụ.

Code Sunny cũ nằm trong [`legacy/`](legacy/) để tham khảo khi port, sẽ xoá dần khi từng module xong.

## Công nghệ

| Phần | Dùng |
|---|---|
| Web + API | Next.js 16 (React 19), Server Components, Server Functions, Route Handlers |
| Database | Supabase Postgres, Drizzle ORM (schema: `src/db/schema.ts`, migration: `drizzle/`) |
| Đăng nhập | Supabase Auth (email/mật khẩu, Google, quên mật khẩu) |
| Ảnh | Supabase Storage: bucket `products`, `reviews`, `avatars`, `returns` |
| Thông báo realtime | Supabase Realtime trên bảng `notifications` |
| Validate | Zod |

## Cấu trúc

```
src/
  app/                 # các trang + route handler
    auth/callback/     # nhận code từ Google / link email
  db/
    schema.ts          # 23 bảng, port từ entity JPA
    index.ts           # Drizzle client (chỉ dùng phía server)
  lib/
    auth.ts            # getCurrentProfile, requireRole("ADMIN", ...)
    supabase/          # client cho server và browser
  proxy.ts             # làm mới session, chặn route cần đăng nhập
drizzle/               # SQL migration
legacy/                # code Sunny (Java/Vue/Python) để tham khảo
```

Quy tắc: mọi nghiệp vụ chạy phía server qua Drizzle (bỏ qua RLS), nên **mỗi hàm nghiệp vụ phải tự gọi
`requireRole(...)`**. RLS chỉ mở cho browser đọc catalog công khai, profile và thông báo của chính mình.

## Cài đặt

1. Tạo project trên [supabase.com](https://supabase.com) (region Singapore).
2. `cp .env.example .env.local` rồi điền URL, publishable key và 2 connection string.
3. Chạy migration:
   ```bash
   npm install
   npm run db:migrate
   ```
4. Bật Google trong Supabase: Authentication → Providers → Google. Thêm redirect URL
   `http://localhost:3000/auth/callback`.
5. Tạo tài khoản admin: đăng ký bình thường, rồi trong SQL Editor chạy
   `update profiles set role = 'ADMIN' where email = '...';`
6. `npm run dev` → http://localhost:3000

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | chạy local |
| `npm run build` | build production |
| `npm run typecheck` | kiểm tra kiểu TS |
| `npm run db:generate` | sinh migration sau khi sửa `schema.ts` |
| `npm run db:migrate` | áp migration lên Supabase |
| `npm run db:studio` | xem dữ liệu bằng Drizzle Studio |

## Lộ trình

- [x] **Giai đoạn 0**: khung Next.js, schema Postgres, Supabase Auth/Storage/RLS
- [ ] **Giai đoạn 1** (MVP): đăng nhập, danh mục, sản phẩm + biến thể, giỏ hàng, wishlist, checkout COD, đơn hàng, admin cơ bản
- [ ] **Giai đoạn 2**: voucher, đánh giá, đổi trả, báo hết hàng, doanh thu/lợi nhuận, chuyển khoản VietQR
- [ ] **Giai đoạn 3**: nhà cung cấp, phiếu nhập, kiểm kho, staff
- [ ] **Giai đoạn 4**: chatbot / gợi ý sản phẩm
