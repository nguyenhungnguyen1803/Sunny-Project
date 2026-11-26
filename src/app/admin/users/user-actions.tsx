"use client";
import { useState, useTransition } from "react";
import { IconButton, cn } from "@/components/admin-ui";
import type { Role } from "@/lib/auth";
import { updateUserAction } from "../actions";

const ROLE_STYLE: Record<Role, string> = {
  CUSTOMER: "bg-muted text-ink/80",
  STAFF: "bg-sky-50 text-sky-700",
  ADMIN: "bg-brand/10 text-brand",
};

/** Inline role picker styled as a badge. */
export function RolePicker({ userId, role, disabled }: { userId: string; role: Role; disabled?: boolean }) {
  const [value, setValue] = useState(role);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div>
      <select
        value={value}
        disabled={disabled || pending}
        title={disabled ? "Không thể đổi vai trò của chính bạn" : "Đổi vai trò"}
        onChange={(e) => {
          const next = e.target.value as Role;
          if (next === "ADMIN" && !confirm("Cấp quyền Quản trị viên? Người này sẽ có toàn quyền quản lý shop.")) return;
          const prev = value;
          setValue(next);
          setError(null);
          start(async () => {
            const res = await updateUserAction(userId, { role: next });
            if (!res.ok) {
              setValue(prev);
              setError(res.error);
            }
          });
        }}
        className={cn(
          "cursor-pointer appearance-none rounded-full border-0 py-0.5 pl-2.5 pr-6 text-xs font-medium outline-none ring-1 ring-inset ring-line transition focus:ring-2 focus:ring-brand/30 disabled:cursor-default",
          "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22><path d=%22M2 4l3 3 3-3%22 fill=%22none%22 stroke=%22%23888%22/></svg>')] bg-[length:10px] bg-[right_8px_center] bg-no-repeat",
          ROLE_STYLE[value],
          pending && "opacity-60",
        )}
      >
        <option value="CUSTOMER">Khách hàng</option>
        <option value="STAFF">Nhân viên</option>
        <option value="ADMIN">Quản trị viên</option>
      </select>
      {error && <p className="mt-1 max-w-48 text-xs text-warn">{error}</p>}
    </div>
  );
}

export function LockButton({ userId, isActive, name, disabled }: { userId: string; isActive: boolean; name: string; disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (disabled) return null;
  return (
    <div className="flex flex-col items-end">
      <IconButton
        icon={isActive ? "ban" : "unlock"}
        label={isActive ? "Khoá tài khoản" : "Mở khoá"}
        tone={isActive ? "danger" : "brand"}
        disabled={pending}
        onClick={() => {
          if (isActive && !confirm(`Khoá tài khoản "${name}"? Người này sẽ không đăng nhập được nữa.`)) return;
          setError(null);
          start(async () => {
            const res = await updateUserAction(userId, { isActive: !isActive });
            if (!res.ok) setError(res.error);
          });
        }}
      />
      {error && <p className="mt-1 max-w-48 text-right text-xs text-warn">{error}</p>}
    </div>
  );
}

