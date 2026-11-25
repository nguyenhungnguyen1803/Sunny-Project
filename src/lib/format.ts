const vnd = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

export function formatVnd(value: number | null | undefined): string {
  return vnd.format(value ?? 0);
}

const dateTime = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "";
  return dateTime.format(typeof value === "string" ? new Date(value) : value);
}

/** "Áo thun Basic!" -> "ao-thun-basic" */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ORDER_STATUS_LABEL = {
  PENDING: "Chờ xác nhận",
  PROCESSING: "Chờ lấy hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Đã hoàn thành",
  CANCELLED: "Đã hủy",
  RETURNED: "Đã hoàn trả",
} as const;

export const ORDER_STATUS_MESSAGE = {
  PENDING: "Đơn hàng của bạn đang chờ xác nhận từ người bán.",
  PROCESSING: "Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị.",
  SHIPPING: "Đơn hàng của bạn đang trên đường giao đến bạn.",
  DELIVERED: "Đơn hàng của bạn đã được giao thành công. Cảm ơn bạn đã mua hàng!",
  CANCELLED: "Đơn hàng của bạn đã bị hủy.",
  RETURNED: "Đơn hàng của bạn đã được hoàn trả.",
} as const;

export const PAYMENT_STATUS_LABEL = {
  PENDING: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  FAILED: "Thanh toán lỗi",
  REFUNDED: "Đã hoàn tiền",
} as const;

export const PAYMENT_METHOD_LABEL = {
  COD: "Thanh toán khi nhận hàng",
  INTERNET_BANKING: "Chuyển khoản ngân hàng",
} as const;
