"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { authFieldClass, Divider, GoogleButton, safeNext } from "@/components/login-panel";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Mật khẩu tối thiểu 8 ký tự.");
    if (password !== form.get("confirm")) return setError("Mật khẩu nhập lại không khớp.");

    setPending(true);
    setError(null);
    const email = String(form.get("email"));
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        // Read by the handle_new_user() trigger to fill the profile.
        data: { first_name: form.get("firstName"), last_name: form.get("lastName") },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setPending(false);
    if (error) {
      setError(error.code === "user_already_exists" ? "Email này đã được đăng ký." : error.message);
      return;
    }
    if (data.session) {
      router.replace(next);
      router.refresh();
    } else {
      setSentTo(email);
    }
  }

  if (sentTo) {
    return (
      <AuthShell title="Kiểm tra hộp thư">
        <div className="bg-muted p-6 text-[14px] leading-relaxed">
          <p className="text-ink/75">
            SEAME đã gửi link xác nhận tới <span className="text-ink">{sentTo}</span>. Mở email và bấm vào link để kích hoạt tài khoản.
            Không thấy thì xem thêm mục Spam / Quảng cáo.
          </p>
          <Link href="/login" className="mt-5 inline-block text-[13px] underline underline-offset-4">Quay lại đăng nhập</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Tạo tài khoản" subtitle="Lưu địa chỉ, theo dõi đơn hàng và nhận ưu đãi thành viên.">
      <GoogleButton next={next} label="Đăng ký với Google" />
      <Divider />
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <input name="lastName" required autoComplete="family-name" placeholder="Họ" aria-label="Họ" className={authFieldClass} />
          <input name="firstName" required autoComplete="given-name" placeholder="Tên" aria-label="Tên" className={authFieldClass} />
        </div>
        <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" className={authFieldClass} />
        <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Mật khẩu (tối thiểu 8 ký tự)" aria-label="Mật khẩu" className={authFieldClass} />
        <input name="confirm" type="password" required autoComplete="new-password" placeholder="Nhập lại mật khẩu" aria-label="Nhập lại mật khẩu" className={authFieldClass} />
        <button type="submit" disabled={pending} className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:opacity-50">
          {pending ? "Đang tạo..." : "Tạo tài khoản"}
        </button>
      </form>
      {error && <p className="mt-5 border border-warn/30 px-4 py-3 text-[13px] text-warn">{error}</p>}
      <p className="mt-6 text-[13px] text-ink/75">
        Đã có tài khoản? <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-ink underline underline-offset-4">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}
