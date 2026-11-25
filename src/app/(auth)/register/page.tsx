"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { GoogleButton, safeNext } from "../google-button";

export default function RegisterPage() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Mật khẩu tối thiểu 8 ký tự.");
    if (password !== form.get("confirm")) return setError("Mật khẩu nhập lại không khớp.");

    setPending(true);
    setError(null);
    const { data, error } = await createClient().auth.signUp({
      email: String(form.get("email")),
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
    // If email confirmation is off in Supabase, we already have a session.
    if (data.session) {
      router.replace(next);
      router.refresh();
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-semibold">Kiểm tra email</h1>
        <Alert kind="success">
          Chúng tôi đã gửi link xác nhận tới email của bạn. Bấm vào link để kích hoạt tài khoản.
        </Alert>
        <Link href="/login" className="text-center text-sm text-brand hover:underline">
          Quay lại đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">Tạo tài khoản</h1>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Họ">
            <Input name="lastName" autoComplete="family-name" required />
          </Field>
          <Field label="Tên">
            <Input name="firstName" autoComplete="given-name" required />
          </Field>
        </div>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Mật khẩu" hint="Tối thiểu 8 ký tự">
          <Input name="password" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <Field label="Nhập lại mật khẩu">
          <Input name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang tạo…" : "Đăng ký"}
        </Button>
      </form>
      <GoogleButton next={next} />
      <p className="text-center text-sm text-zinc-600">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
