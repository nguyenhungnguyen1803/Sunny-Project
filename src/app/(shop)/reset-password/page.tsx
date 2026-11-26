"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { authFieldClass } from "@/components/login-panel";
import { createClient } from "@/lib/supabase/client";

/** Landing page of the reset link (the callback route already created a session). */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Mật khẩu tối thiểu 8 ký tự.");
    if (password !== form.get("confirm")) return setError("Mật khẩu nhập lại không khớp.");
    setPending(true);
    const { error } = await createClient().auth.updateUser({ password });
    setPending(false);
    if (error) {
      setError(error.code === "same_password" ? "Mật khẩu mới phải khác mật khẩu cũ." : "Link đã hết hạn. Vui lòng yêu cầu link mới.");
      return;
    }
    router.replace("/account");
    router.refresh();
  }

  return (
    <AuthShell title="Đặt mật khẩu mới">
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Mật khẩu mới (tối thiểu 8 ký tự)" aria-label="Mật khẩu mới" className={authFieldClass} />
        <input name="confirm" type="password" required autoComplete="new-password" placeholder="Nhập lại mật khẩu" aria-label="Nhập lại mật khẩu" className={authFieldClass} />
        <button type="submit" disabled={pending} className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:opacity-50">
          {pending ? "Đang lưu..." : "Lưu mật khẩu"}
        </button>
        {error && <p className="border border-warn/30 px-4 py-3 text-[13px] text-warn">{error}</p>}
      </form>
    </AuthShell>
  );
}
