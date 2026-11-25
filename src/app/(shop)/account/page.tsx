import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const me = await requirePageRole();
  return (
    <>
      <PageTitle>Thông tin tài khoản</PageTitle>
      <Card className="max-w-lg">
        <p className="mb-4 text-sm text-zinc-600">Email: <strong>{me.email}</strong></p>
        <ProfileForm firstName={me.firstName ?? ""} lastName={me.lastName ?? ""} phone={me.phone ?? ""} />
        <p className="mt-6 border-t border-zinc-100 pt-4 text-sm">
          Muốn đổi mật khẩu?{" "}
          <Link href="/forgot-password" className="text-brand hover:underline">Gửi link đặt lại mật khẩu</Link>
        </p>
      </Card>
    </>
  );
}
