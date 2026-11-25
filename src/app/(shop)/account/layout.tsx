import Link from "next/link";

const LINKS = [
  { href: "/account", label: "Thông tin tài khoản" },
  { href: "/account/orders", label: "Đơn hàng của tôi" },
  { href: "/account/addresses", label: "Sổ địa chỉ" },
] as const;

/** Auth is enforced by proxy.ts (redirect) and requirePageRole() in each page. */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr]">
      <nav className="flex gap-4 text-sm md:flex-col md:gap-2">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="text-zinc-700 hover:text-brand">
            {l.label}
          </Link>
        ))}
      </nav>
      <div>{children}</div>
    </div>
  );
}
