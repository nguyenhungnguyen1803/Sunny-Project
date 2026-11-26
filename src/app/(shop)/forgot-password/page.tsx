"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { authFieldClass } from "@/components/login-panel";
import { createClient } from "@/lib/supabase/client";

/** Replaces Sunny's OtpService + ForgotPasswordPage: Supabase emails a reset link. */
export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const email = String(new FormData(e.currentTarget).get("email"));
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setPending(false);
    if (error) setError("Không gửi được email, bạn thử lại sau nhé.");
    else setSentTo(email);
  }

  return (
    <AuthShell title="Quên mật khẩu" subtitle={!sentTo && "Nhập email đã đăng ký, SEAME sẽ gửi link để bạn đặt mật khẩu mới."}>
      {sentTo ? (
        <div className="bg-muted p-6 text-[14px] leading-relaxed text-ink/75">
          Nếu <span className="text-ink">{sentTo}</span> đã đăng ký, bạn sẽ nhận được link đặt lại mật khẩu trong vài phút. Không thấy thì xem thêm mục Spam.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <input name="email" type="email" required autoComplete="email" placeholder="Email của bạn" aria-label="Email" className={authFieldClass} />
          <button type="submit" disabled={pending} className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:opacity-50">
            {pending ? "Đang gửi..." : "Gửi link đặt lại"}
          </button>
          {error && <p className="border border-warn/30 px-4 py-3 text-[13px] text-warn">{error}</p>}
        </form>
      )}
      <Link href="/login" className="mt-6 inline-block text-[13px] underline underline-offset-4">Quay lại đăng nhập</Link>
    </AuthShell>
  );
}
