"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

/** Replaces Sunny's OtpService + ForgotPasswordPage: Supabase emails a reset link. */
export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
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
    if (error) setError("Không gửi được email, vui lòng thử lại sau.");
    else setSent(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">Quên mật khẩu</h1>
      {sent ? (
        <Alert kind="success">Nếu email tồn tại, bạn sẽ nhận được link đặt lại mật khẩu trong vài phút.</Alert>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Email đã đăng ký">
            <Input name="email" type="email" autoComplete="email" required />
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang gửi…" : "Gửi link đặt lại"}
          </Button>
        </form>
      )}
      <Link href="/login" className="text-center text-sm text-brand hover:underline">
        Quay lại đăng nhập
      </Link>
    </div>
  );
}
