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
| `npm test` | integration test nghiệp vụ (cần `TEST_DATABASE_URL`, xem dưới) |
| `npm run db:generate` | sinh migration sau khi sửa `schema.ts` |
| `npm run db:migrate` | áp migration lên Supabase |
| `npm run db:studio` | xem dữ liệu bằng Drizzle Studio |

## Test

`tests/order-flow.test.ts` chạy các quy tắc nghiệp vụ (giỏ hàng, đặt hàng, trừ kho khi giao, huỷ đơn, RLS...)
trên Postgres thật. Không có `TEST_DATABASE_URL` thì test tự bỏ qua.

```bash
# một database Postgres trống bất kỳ (KHÔNG dùng DB production: test xoá sạch dữ liệu)
psql "$TEST_DATABASE_URL" -f tests/supabase-stub.sql      # giả lập schema auth/storage của Supabase
DIRECT_URL="$TEST_DATABASE_URL" npx drizzle-kit migrate
TEST_DATABASE_URL=postgres://... npm test
```

## Nghiệp vụ giữ từ Sunny

- Giá bán: giá KM phân loại → giá KM sản phẩm → giá phân loại → giá sản phẩm.
- Phí ship lấy từ `system_configs` (`shipping.defaultFee` = 30.000, miễn phí từ `shipping.freeThreshold` = 500.000).
- **Kho chỉ bị trừ khi đơn chuyển sang Đang giao**, được hoàn lại nếu huỷ sau khi đã giao.
- Khách chỉ huỷ được đơn Chờ xác nhận. Đơn đã huỷ không đổi trạng thái được nữa.
- Đơn COD tự thành Đã thanh toán khi Đã giao.
- Giá vốn được chụp lại vào `order_items.cost_price` lúc đặt, không bao giờ gửi xuống trình duyệt.
- Sản phẩm / phân loại đã có đơn thì bị ẩn chứ không xoá.
- Wishlist lưu ở localStorage.

## Lộ trình

- [x] **Giai đoạn 0**: khung Next.js, schema Postgres, Supabase Auth/Storage/RLS
- [x] **Giai đoạn 1** (MVP): đăng nhập (email, Google, quên mật khẩu), danh mục, sản phẩm + phân loại, giỏ hàng,
      wishlist, checkout (COD / chuyển khoản thủ công), đơn hàng của tôi, tra cứu đơn, admin: tổng quan, sản phẩm
      (upload ảnh), danh mục, đơn hàng
  - Còn lại cho GĐ2: email xác nhận / cập nhật đơn (Sunny dùng SMTP), mã QR chuyển khoản
- [ ] **Giai đoạn 2**: voucher, đánh giá, đổi trả, báo hết hàng, doanh thu/lợi nhuận, chuyển khoản VietQR
- [ ] **Giai đoạn 3**: nhà cung cấp, phiếu nhập, kiểm kho, staff
- [ ] **Giai đoạn 4**: chatbot / gợi ý sản phẩm
