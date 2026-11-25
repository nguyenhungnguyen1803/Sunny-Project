"use client";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { deleteCategoryAction, saveCategoryAction } from "../actions";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parentId: number | null;
  isActive: boolean;
  showOnHomepage: boolean;
  productCount: number;
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const roots = categories.filter((c) => c.parentId == null);
  const kids = (id: number) => categories.filter((c) => c.parentId === id);
  const current = editing === "new" ? null : editing;

  function submit(form: FormData) {
    start(async () => {
      setError(null);
      const parent = String(form.get("parentId") ?? "");
      const res = await saveCategoryAction(
        {
          name: String(form.get("name")),
          slug: String(form.get("slug")),
          description: String(form.get("description")),
          parentId: parent ? Number(parent) : null,
          isActive: form.get("isActive") === "on",
          showOnHomepage: form.get("showOnHomepage") === "on",
        },
        current?.id,
      );
      if (!res.ok) setError(res.error);
      else setEditing(null);
    });
  }

  function remove(c: Category) {
    if (!confirm(`Xoá danh mục "${c.name}"?`)) return;
    start(async () => {
      const res = await deleteCategoryAction(c.id);
      if (!res.ok) setError(res.error);
    });
  }

  const row = (c: Category, depth: number) => (
    <li key={c.id} className="flex items-center justify-between gap-3 py-2 text-sm" style={{ paddingLeft: depth * 20 }}>
      <span>
        {depth > 0 && <span className="mr-1 text-zinc-400">└</span>}
        <span className="font-medium">{c.name}</span>
        <span className="ml-2 text-xs text-zinc-500">/{c.slug} · {c.productCount} SP</span>
        {!c.isActive && <Badge className="ml-2 bg-zinc-200 text-zinc-600">Ẩn</Badge>}
        {c.showOnHomepage && <Badge className="ml-2 bg-amber-100 text-amber-800">Trang chủ</Badge>}
      </span>
      <span className="flex gap-1">
        <Button variant="ghost" className="h-8" onClick={() => setEditing(c)}>Sửa</Button>
        <Button variant="ghost" className="h-8 text-red-600" onClick={() => remove(c)} disabled={pending}>Xoá</Button>
      </span>
    </li>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Tất cả danh mục</h2>
          <Button onClick={() => setEditing("new")}>+ Thêm</Button>
        </div>
        {error && !editing && <Alert>{error}</Alert>}
        <ul className="divide-y divide-zinc-100">
          {roots.map((c) => [row(c, 0), ...kids(c.id).map((k) => row(k, 1))])}
        </ul>
        {!categories.length && <p className="py-6 text-center text-sm text-zinc-500">Chưa có danh mục.</p>}
      </Card>

      {editing && (
        <Card className="h-fit">
          <h2 className="mb-4 font-semibold">{current ? `Sửa “${current.name}”` : "Danh mục mới"}</h2>
          <form key={current?.id ?? "new"} action={submit} className="flex flex-col gap-3">
            {error && <Alert>{error}</Alert>}
            <Field label="Tên"><Input name="name" defaultValue={current?.name} required /></Field>
            <Field label="Slug" hint="Để trống để tự tạo từ tên"><Input name="slug" defaultValue={current?.slug} /></Field>
            <Field label="Danh mục cha">
              <Select name="parentId" defaultValue={current?.parentId ?? ""}>
                <option value="">— Không có —</option>
                {roots.filter((r) => r.id !== current?.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            <Field label="Mô tả"><Textarea name="description" defaultValue={current?.description ?? ""} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={current?.isActive ?? true} /> Hiển thị</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showOnHomepage" defaultChecked={current?.showOnHomepage} /> Hiện ở trang chủ</label>
            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu"}</Button>
              <Button type="button" variant="ghost" onClick={() => { setEditing(null); setError(null); }}>Huỷ</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
