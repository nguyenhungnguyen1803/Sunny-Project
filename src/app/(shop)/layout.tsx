import Link from "next/link";
import { Header } from "@/components/header";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8">{children}</main>
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-zinc-600 sm:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-brand">Seame</p>
            <p className="mt-2">Thời trang cho mỗi ngày.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="font-medium text-zinc-900">Hỗ trợ</p>
            <Link href="/track" className="hover:text-brand">Tra cứu đơn hàng</Link>
            <Link href="/account/orders" className="hover:text-brand">Đơn hàng của tôi</Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="font-medium text-zinc-900">Mua sắm</p>
            <Link href="/products" className="hover:text-brand">Tất cả sản phẩm</Link>
            <Link href="/wishlist" className="hover:text-brand">Yêu thích</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
