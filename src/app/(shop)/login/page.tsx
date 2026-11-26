"use client";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginPanel, safeNext } from "@/components/login-panel";

export default function LoginPage() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  return (
    <AuthShell title="Đăng nhập" subtitle="Đăng nhập để mua hàng, theo dõi đơn và lưu địa chỉ giao hàng.">
      <LoginPanel next={next} initialError={params.get("error") ? "Đăng nhập thất bại, vui lòng thử lại." : null} />
    </AuthShell>
  );
}
