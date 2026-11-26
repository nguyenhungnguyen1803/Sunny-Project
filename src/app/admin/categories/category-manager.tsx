"use client";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, DataTable, EmptyRow, Field, IconButton, Input, Select, Td, Textarea, Tr } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { Modal } from "@/components/modal";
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
  const ordered = roots.flatMap((r) => [{ c: r, depth: 0 }, ...kids(r.id).map((k) => ({ c: k, depth: 1 }))]);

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
      setError(null);
      const res = await deleteCategoryAction(c.id);
      if (!res.ok) setError(res.error);
    });
  }

  function open(c: Category | "new") {
    setError(null);
    setEditing(c);
  }

  return (
    <>
      {error && !editing && <div className="mb-4"><Alert>{error}</Alert></div>}
      <DataTable
        minWidth={720}
        toolbar={
          <>
            <span className="text-sm text-ink-soft">{roots.length} danh mục chính · {categories.length - roots.length} danh mục con</span>
            <Button icon="plus" onClick={() => open("new")}>Thêm danh mục</Button>
          </>
        }
        columns={[{ label: "Tên danh mục" }, { label: "Đường dẫn" }, { label: "Sản phẩm", align: "right" }, { label: "Hiển thị" }, { label: "", align: "right" }]}
      >
        {ordered.map(({ c, depth }) => (
          <Tr key={c.id} muted={!c.isActive}>
            <Td>
              <div className="flex items-center gap-2.5" style={{ paddingLeft: depth * 28 }}>
                {depth > 0 ? (
                  <span className="text-ink-soft">└</span>
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand"><Icon name="list" size={16} /></span>
                )}
                <span className="font-medium">{c.name}</span>
              </div>
            </Td>
            <Td className="font-mono text-xs text-ink-soft">/{c.slug}</Td>
            <Td align="right">{c.productCount}</Td>
            <Td>
              <div className="flex flex-wrap gap-1">
                {c.isActive ? <Badge tone="good" dot>Hiển thị</Badge> : <Badge tone="muted" dot>Ẩn</Badge>}
                {c.showOnHomepage && <Badge tone="amber">Trang chủ</Badge>}
              </div>
            </Td>
            <Td align="right">
              <div className="flex justify-end gap-0.5">
                <IconButton icon="edit" label="Sửa" onClick={() => open(c)} />
                <IconButton icon="trash" label="Xoá" tone="danger" disabled={pending} onClick={() => remove(c)} />
              </div>
            </Td>
          </Tr>
        ))}
        {!categories.length && (
          <EmptyRow colSpan={5} icon="list" action={<Button icon="plus" onClick={() => open("new")}>Thêm danh mục đầu tiên</Button>}>Chưa có danh mục.</EmptyRow>
        )}
      </DataTable>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? `Sửa “${current.name}”` : "Thêm danh mục"}>
        <form key={current?.id ?? "new"} action={submit} className="flex flex-col gap-4">
          {error && <Alert>{error}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tên"><Input name="name" defaultValue={current?.name} required /></Field>
            <Field label="Slug" hint="Để trống để tự tạo từ tên"><Input name="slug" defaultValue={current?.slug} className="font-mono" /></Field>
          </div>
          <Field label="Danh mục cha">
            <Select name="parentId" defaultValue={current?.parentId ?? ""}>
              <option value="">— Không có (danh mục chính) —</option>
              {roots.filter((r) => r.id !== current?.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
          <Field label="Mô tả"><Textarea name="description" defaultValue={current?.description ?? ""} /></Field>
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={current?.isActive ?? true} className="accent-[var(--brand)]" /> Hiển thị trên cửa hàng</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showOnHomepage" defaultChecked={current?.showOnHomepage} className="accent-[var(--brand)]" /> Hiện ở trang chủ</label>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Huỷ</Button>
            <Button type="submit" icon="check" disabled={pending}>{pending ? "Đang lưu…" : "Lưu danh mục"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
