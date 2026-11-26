// Shop policies (sample content from SEAME_shop). Edit to match how the shop actually works.
// Vietnamese e-commerce rules require these to be public.

export const POLICIES: Record<string, { title: string; summary: string; sections: { heading: string; body: string[] }[] }> = {
  "doi-hang": {
    title: "Chính sách đổi hàng",
    summary: "Đổi size, đổi mẫu trong 7 ngày kể từ khi nhận hàng.",
    sections: [
      {
        heading: "Điều kiện đổi",
        body: [
          "Sản phẩm còn nguyên tem mác, chưa giặt, chưa qua sử dụng.",
          "Trong vòng 7 ngày kể từ ngày nhận hàng.",
          "Mỗi đơn được đổi 1 lần. Sản phẩm giảm giá trên 30% không áp dụng đổi.",
        ],
      },
      {
        heading: "Cách đổi",
        body: [
          "Nhắn shop qua Zalo/Facebook kèm mã đơn và ảnh sản phẩm.",
          "Gửi hàng về shop. Shop kiểm tra và gửi lại sản phẩm mới trong 2–3 ngày.",
          "Lỗi do shop (sai mẫu, lỗi may): shop chịu phí ship 2 chiều. Đổi do khách: khách chịu phí ship.",
        ],
      },
    ],
  },
  "van-chuyen": {
    title: "Chính sách vận chuyển",
    summary: "Giao toàn quốc, miễn phí cho đơn từ 500.000đ.",
    sections: [
      {
        heading: "Phí và thời gian",
        body: [
          "Phí ship đồng giá 30.000đ, miễn phí cho đơn từ 500.000đ.",
          "Nội thành: 1–2 ngày. Tỉnh khác: 3–5 ngày làm việc.",
        ],
      },
      {
        heading: "Kiểm tra hàng",
        body: [
          "Khách được kiểm tra hàng trước khi thanh toán (đơn COD).",
          "Nếu hàng sai hoặc lỗi, vui lòng từ chối nhận và báo shop ngay.",
        ],
      },
    ],
  },
  "bao-quan": {
    title: "Hướng dẫn bảo quản",
    summary: "Giữ đồ luôn đẹp như mới với vài lưu ý nhỏ.",
    sections: [
      {
        heading: "Giặt",
        body: [
          "Giặt tay hoặc giặt máy chế độ nhẹ, nước lạnh dưới 30°C.",
          "Lộn trái sản phẩm, cho vào túi giặt. Không dùng chất tẩy mạnh.",
          "Giặt riêng đồ màu đậm trong 2–3 lần đầu.",
        ],
      },
      {
        heading: "Phơi và ủi",
        body: [
          "Phơi trong bóng râm, tránh nắng gắt để giữ màu.",
          "Ủi ở nhiệt độ thấp, ủi mặt trái với chất liệu lụa, voan.",
        ],
      },
    ],
  },
  "bao-mat": {
    title: "Chính sách bảo mật",
    summary: "Thông tin của bạn chỉ dùng để giao hàng.",
    sections: [
      {
        heading: "Thông tin thu thập",
        body: ["Họ tên, số điện thoại, địa chỉ nhận hàng khi bạn đặt hàng."],
      },
      {
        heading: "Mục đích sử dụng",
        body: [
          "Xác nhận đơn, giao hàng và hỗ trợ đổi trả.",
          "Shop không bán hay chia sẻ thông tin cho bên thứ ba, trừ đơn vị vận chuyển.",
        ],
      },
    ],
  },
};
