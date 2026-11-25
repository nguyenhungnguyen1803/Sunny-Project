"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { GoogleButton, safeNext } from "../google-button";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [error, setError] = useState<string | null>(
    params.get("error") ? "Đăng nhập thất bại, vui lòng thử lại." : null,
  );
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setPending(false);
    if (error) {
      setError(
        error.code === "email_not_confirmed"
          ? "Email chưa được xác nhận. Vui lòng kiểm tra hộp thư."
          : "Email hoặc mật khẩu không đúng.",
      );
      return;
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">Đăng nhập</h1>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Mật khẩu">
          <Input name="password" type="password" autoComplete="current-password" required />
        </Field>
        <div className="-mt-2 text-right text-sm">
          <Link href="/forgot-password" className="text-brand hover:underline">
            Quên mật khẩu?
          </Link>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang đăng nhập…" : "Đăng nhập"}
        </Button>
      </form>
      <div className="flex items-center gap-3 text-xs text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200" />
        hoặc
        <span className="h-px flex-1 bg-zinc-200" />
      </div>
      <GoogleButton next={next} />
      <p className="text-center text-sm text-zinc-600">
        Chưa có tài khoản?{" "}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-brand hover:underline">
          Đăng ký
        </Link>
      </p>
    </div>
  );
}
