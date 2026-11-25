"use client";
import { useState, useTransition } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { updateProfileAction } from "../actions";

export function ProfileForm(props: { firstName: string; lastName: string; phone: string }) {
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      action={(form) =>
        start(async () => {
          const res = await updateProfileAction({
            firstName: String(form.get("firstName")),
            lastName: String(form.get("lastName")),
            phone: String(form.get("phone")),
          });
          setMsg(res.ok ? { kind: "success", text: "Đã lưu thông tin" } : { kind: "error", text: res.error });
        })
      }
      className="flex flex-col gap-4"
    >
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Họ"><Input name="lastName" defaultValue={props.lastName} required /></Field>
        <Field label="Tên"><Input name="firstName" defaultValue={props.firstName} required /></Field>
      </div>
      <Field label="Số điện thoại"><Input name="phone" type="tel" defaultValue={props.phone} /></Field>
      <Button type="submit" disabled={pending} className="self-start">{pending ? "Đang lưu…" : "Lưu thay đổi"}</Button>
    </form>
  );
}
