"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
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
      setError(
        error.code === "same_password"
          ? "Mật khẩu mới phải khác mật khẩu cũ."
          : "Link đã hết hạn. Vui lòng yêu cầu link mới.",
      );
      return;
    }
    router.replace("/account");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">Đặt mật khẩu mới</h1>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Mật khẩu mới" hint="Tối thiểu 8 ký tự">
          <Input name="password" type="password" autoComplete="new-password" required />
        </Field>
        <Field label="Nhập lại mật khẩu">
          <Input name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu mật khẩu"}
        </Button>
      </form>
    </div>
  );
}
