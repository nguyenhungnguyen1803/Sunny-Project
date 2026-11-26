"use client";
import { useState, useTransition } from "react";
import { Alert, Button, Card, Field, Input } from "@/components/admin-ui";
import { saveSettingsAction } from "../actions";

type Group = { group: string; label: string; items: { key: string; value: string; type: string; description: string }[] };

export function SettingsForm({ groups }: { groups: Group[] }) {
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function submit(form: FormData) {
    const values = groups.flatMap((g) =>
      g.items.map((i) => ({
        group: g.group,
        key: i.key,
        value: i.type === "BOOLEAN" ? String(form.get(`${g.group}.${i.key}`) === "on") : String(form.get(`${g.group}.${i.key}`) ?? ""),
      })),
    );
    start(async () => {
      const res = await saveSettingsAction(values);
      setMsg(res.ok ? { kind: "success", text: "Đã lưu cài đặt" } : { kind: "error", text: res.error });
    });
  }

  if (!groups.length) return <Alert kind="info">Chưa có cấu hình. Hãy chạy migration mới nhất (npm run db:migrate).</Alert>;

  return (
    <form action={submit} className="flex max-w-2xl flex-col gap-6">
      {groups.map((g) => (
        <Card key={g.group} className="flex flex-col gap-3">
          <h2 className="font-semibold">{g.label}</h2>
          {g.items.map((i) => {
            const name = `${g.group}.${i.key}`;
            return i.type === "BOOLEAN" ? (
              <label key={name} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={name} defaultChecked={i.value === "true"} /> {i.description}
              </label>
            ) : (
              <Field key={name} label={i.description}>
                <Input name={name} defaultValue={i.value} type={i.type === "NUMBER" ? "number" : "text"} min={i.type === "NUMBER" ? 0 : undefined} />
              </Field>
            );
          })}
        </Card>
      ))}
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <Button type="submit" disabled={pending} className="self-start">{pending ? "Đang lưu…" : "Lưu cài đặt"}</Button>
    </form>
  );
}
