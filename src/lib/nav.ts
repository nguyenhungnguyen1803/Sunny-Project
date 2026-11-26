export const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/products", label: "Cửa hàng", shop: true },
  { href: "/products?sale=1", label: "Sale" },
  { href: "/policies/doi-hang", label: "Chính sách" },
] as const;

export const POLICY_NAV = [
  { href: "/policies/doi-hang", label: "Đổi hàng" },
  { href: "/policies/van-chuyen", label: "Vận chuyển" },
  { href: "/policies/bao-quan", label: "Bảo quản" },
  { href: "/policies/bao-mat", label: "Bảo mật" },
] as const;
