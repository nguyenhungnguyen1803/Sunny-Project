"use client";
import { useState, useTransition, type ComponentProps } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Alert, Button, Field, Input } from "@/components/ui";
import { updateProfileAction } from "../actions";

/** Input with a leading icon. */
function IconInput({ icon, ...props }: ComponentProps<"input"> & { icon: IconName }) {
  return (
    <div className="relative">
      <Icon name={icon} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
      <Input className="pl-11" {...props} />
    </div>
  );
}

export function ProfileForm(props: { email: string; firstName: string; lastName: string; phone: string }) {
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [formKey, setFormKey] = useState(0);

  return (
    <form
      key={formKey}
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
      onChange={() => msg && setMsg(null)}
      className="flex flex-col gap-4"
    >
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <Field label="Email đăng nhập">
        <IconInput icon="mail" value={props.email} readOnly disabled className="pl-11 bg-muted/40" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Họ"><IconInput icon="user" name="lastName" defaultValue={props.lastName} autoComplete="family-name" required /></Field>
        <Field label="Tên"><IconInput icon="user" name="firstName" defaultValue={props.firstName} autoComplete="given-name" required /></Field>
      </div>
      <Field label="Số điện thoại" hint="Dùng để shop liên hệ khi giao hàng">
        <IconInput icon="phone" name="phone" type="tel" inputMode="tel" defaultValue={props.phone} autoComplete="tel" placeholder="VD: 0901 234 567" />
      </Field>
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <Button type="submit" disabled={pending} className="h-11 px-6">
          <Icon name="check" size={18} /> {pending ? "Đang lưu…" : "Lưu thay đổi"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-11 px-6"
          onClick={() => {
            setMsg(null);
            setFormKey((k) => k + 1); // khôi phục giá trị ban đầu
          }}
        >
          Hoàn tác
        </Button>
      </div>
    </form>
  );
}
