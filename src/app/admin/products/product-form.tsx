"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";
import { Alert, Button, Card, Field, Input, Textarea, cn } from "@/components/admin-ui";
import { slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { ProductInput } from "@/services/admin-catalog";
import { deleteProductAction, saveProductAction } from "../actions";

type Category = { id: number; name: string; parentId: number | null };
/** Form-side shape; numbers may be strings while typing (zod coerces on the server). */
type Variant = {
  id?: number;
  sku: string;
  size: string;
  color: string;
  material: string;
  price: number | string | null;
  salePrice: number | string | null;
  costPrice: number | string | null;
  stockQuantity: number | string;
  isActive: boolean;
};
type Img = { imageUrl: string; isPrimary: boolean };

type FormState = {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  materialAndCare: string;
  sizeGuide: string;
  brand: string;
  price: number | string;
  salePrice: number | string | null;
  costPrice: number | string | null;
  stockQuantity: number | string;
  minStockLevel: number | string;
  categoryIds: number[];
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  images: Img[];
  variants: Variant[];
};

const EMPTY: FormState = {
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  materialAndCare: "",
  sizeGuide: "",
  brand: "",
  price: "",
  salePrice: "",
  costPrice: "",
  stockQuantity: 0,
  minStockLevel: 5,
  categoryIds: [],
  isActive: true,
  isFeatured: false,
  isNew: true,
  images: [],
  variants: [],
};

export function ProductForm({ productId, categories, initial }: { productId?: number; categories: Category[]; initial?: FormState }) {
  const router = useRouter();
  const [f, setF] = useState<FormState>(initial ?? EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const text = (k: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never);

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const added: Img[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("products").upload(path, file, { contentType: file.type });
      if (error) {
        setError(`Không tải được ảnh ${file.name}: ${error.message}`);
        continue;
      }
      added.push({ imageUrl: supabase.storage.from("products").getPublicUrl(path).data.publicUrl, isPrimary: false });
    }
    setF((s) => {
      const images = [...s.images, ...added];
      if (images.length && !images.some((i) => i.isPrimary)) images[0] = { ...images[0], isPrimary: true };
      return { ...s, images };
    });
    setUploading(false);
  }

  const moveImage = (from: number, to: number) =>
    setF((s) => {
      if (to < 0 || to >= s.images.length) return s;
      const images = [...s.images];
      const [img] = images.splice(from, 1);
      images.splice(to, 0, img);
      return { ...s, images };
    });

  const setVariant = (i: number, patch: Partial<Variant>) =>
    setF((s) => ({ ...s, variants: s.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  /** Quick generator: "S, M, L" × "Đen, Trắng" -> 6 variants. */
  function generateVariants(sizesRaw: string, colorsRaw: string) {
    const sizes = sizesRaw.split(",").map((s) => s.trim()).filter(Boolean);
    const colors = colorsRaw.split(",").map((s) => s.trim()).filter(Boolean);
    const combos = (sizes.length ? sizes : [""]).flatMap((size) => (colors.length ? colors : [""]).map((color) => ({ size, color })));
    setF((s) => {
      const existing = new Set(s.variants.map((v) => `${v.size}|${v.color}`));
      const base = s.sku || slugify(s.name).toUpperCase().slice(0, 12) || "SP";
      const fresh: Variant[] = combos
        .filter((c) => !existing.has(`${c.size}|${c.color}`))
        .map((c) => ({
          sku: [base, slugify(c.color).toUpperCase(), c.size.toUpperCase()].filter(Boolean).join("-"),
          size: c.size,
          color: c.color,
          material: "",
          price: null,
          salePrice: null,
          costPrice: null,
          stockQuantity: 0,
          isActive: true,
        }));
      return { ...s, variants: [...s.variants, ...fresh] };
    });
  }

  function save() {
    start(async () => {
      setError(null);
      const res = await saveProductAction(f as ProductInput, productId);
      if (!res.ok) return setError(res.error);
      router.push(productId ? `/admin/products/${res.data}` : "/admin/products");
      if (productId) setError(null);
    });
  }

  function remove() {
    if (!productId || !confirm("Xoá sản phẩm này? Sản phẩm đã có đơn hàng sẽ được ẩn thay vì xoá.")) return;
    start(async () => {
      const res = await deleteProductAction(productId);
      if (!res.ok) return setError(res.error);
      router.push("/admin/products");
    });
  }

  const roots = categories.filter((c) => c.parentId == null);
  const kids = (id: number) => categories.filter((c) => c.parentId === id);
  const toggleCat = (id: number) =>
    set("categoryIds", f.categoryIds.includes(id) ? f.categoryIds.filter((x) => x !== id) : [...f.categoryIds, id]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-6">
        <Card className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Tên sản phẩm"><Input value={f.name} onChange={text("name")} required /></Field>
          </div>
          <Field label="SKU"><Input value={f.sku} onChange={text("sku")} required /></Field>
          <Field label="Slug (URL)" hint={`/products/${f.slug || slugify(f.name) || "…"}`}>
            <Input value={f.slug} onChange={text("slug")} placeholder="Để trống để tự tạo" />
          </Field>
          <Field label="Thương hiệu"><Input value={f.brand} onChange={text("brand")} /></Field>
          <div className="sm:col-span-2">
            <Field label="Mô tả ngắn"><Input value={f.shortDescription} onChange={text("shortDescription")} maxLength={500} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Mô tả chi tiết"><Textarea value={f.description} onChange={text("description")} rows={5} /></Field>
          </div>
          <Field label="Chất liệu & bảo quản"><Textarea value={f.materialAndCare} onChange={text("materialAndCare")} /></Field>
          <Field label="Hướng dẫn chọn size"><Textarea value={f.sizeGuide} onChange={text("sizeGuide")} /></Field>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Hình ảnh</h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {f.images.map((img, i) => (
              <div key={img.imageUrl} className={cn("relative aspect-square overflow-hidden rounded-md border-2", img.isPrimary ? "border-ink" : "border-line")}>
                <Image src={img.imageUrl} alt="" fill sizes="150px" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 px-1 py-0.5 text-[11px] text-white">
                  <button type="button" onClick={() => moveImage(i, i - 1)} aria-label="Lên">◀</button>
                  <button type="button" onClick={() => set("images", f.images.map((x, j) => ({ ...x, isPrimary: j === i })))}>{img.isPrimary ? "★ Chính" : "☆"}</button>
                  <button type="button" onClick={() => moveImage(i, i + 1)} aria-label="Xuống">▶</button>
                  <button type="button" onClick={() => set("images", f.images.filter((_, j) => j !== i))} aria-label="Xoá ảnh">✕</button>
                </div>
              </div>
            ))}
            <label className="flex aspect-square cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-ink/25 text-sm text-ink-soft hover:border-ink">
              {uploading ? "Đang tải…" : "+ Ảnh"}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={upload} disabled={uploading} />
            </label>
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Phân loại (size / màu)</h2>
            <VariantGenerator onGenerate={generateVariants} />
          </div>
          {f.variants.length === 0 ? (
            <p className="text-sm text-ink-soft">Không có phân loại: dùng giá và tồn kho chung của sản phẩm.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                  <tr><th className="pb-2">Màu</th><th className="pb-2">Size</th><th className="pb-2">SKU</th><th className="pb-2">Giá riêng</th><th className="pb-2">Giá KM</th><th className="pb-2">Giá nhập</th><th className="pb-2">Tồn</th><th /></tr>
                </thead>
                <tbody>
                  {f.variants.map((v, i) => (
                    <tr key={v.id ?? `new-${i}`}>
                      <td className="pr-2 py-1"><Input value={v.color ?? ""} onChange={(e) => setVariant(i, { color: e.target.value })} className="h-8 w-24" /></td>
                      <td className="pr-2 py-1"><Input value={v.size ?? ""} onChange={(e) => setVariant(i, { size: e.target.value })} className="h-8 w-16" /></td>
                      <td className="pr-2 py-1"><Input value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} className="h-8 w-40 font-mono text-xs" /></td>
                      <td className="pr-2 py-1"><Input type="number" min={0} value={v.price ?? ""} onChange={(e) => setVariant(i, { price: e.target.value })} className="h-8 w-28" placeholder="= SP" /></td>
                      <td className="pr-2 py-1"><Input type="number" min={0} value={v.salePrice ?? ""} onChange={(e) => setVariant(i, { salePrice: e.target.value })} className="h-8 w-28" /></td>
                      <td className="pr-2 py-1"><Input type="number" min={0} value={v.costPrice ?? ""} onChange={(e) => setVariant(i, { costPrice: e.target.value })} className="h-8 w-28" /></td>
                      <td className="pr-2 py-1"><Input type="number" min={0} value={v.stockQuantity ?? 0} onChange={(e) => setVariant(i, { stockQuantity: e.target.value })} className="h-8 w-20" /></td>
                      <td className="py-1"><button type="button" className="text-warn" onClick={() => set("variants", f.variants.filter((_, j) => j !== i))} aria-label="Xoá phân loại">✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">Giá</h2>
          <Field label="Giá bán (₫)"><Input type="number" min={0} value={f.price} onChange={text("price")} required /></Field>
          <Field label="Giá khuyến mãi (₫)"><Input type="number" min={0} value={f.salePrice ?? ""} onChange={text("salePrice")} /></Field>
          <Field label="Giá nhập (₫)" hint="Chỉ admin thấy, dùng tính lợi nhuận"><Input type="number" min={0} value={f.costPrice ?? ""} onChange={text("costPrice")} /></Field>
          {f.variants.length === 0 && (
            <Field label="Tồn kho"><Input type="number" min={0} value={f.stockQuantity} onChange={text("stockQuantity")} /></Field>
          )}
          <Field label="Cảnh báo khi tồn ≤"><Input type="number" min={0} value={f.minStockLevel} onChange={text("minStockLevel")} /></Field>
        </Card>

        <Card className="flex flex-col gap-2 text-sm">
          <h2 className="mb-1 font-semibold">Hiển thị</h2>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Đang bán</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> Nổi bật (trang chủ)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.isNew} onChange={(e) => set("isNew", e.target.checked)} /> Hàng mới</label>
        </Card>

        <Card className="text-sm">
          <h2 className="mb-2 font-semibold">Danh mục</h2>
          {!categories.length && <p className="text-ink-soft">Chưa có danh mục.</p>}
          <ul className="flex flex-col gap-1">
            {roots.map((c) => (
              <li key={c.id}>
                <label className="flex items-center gap-2"><input type="checkbox" checked={f.categoryIds.includes(c.id)} onChange={() => toggleCat(c.id)} /> {c.name}</label>
                {kids(c.id).map((k) => (
                  <label key={k.id} className="ml-5 flex items-center gap-2"><input type="checkbox" checked={f.categoryIds.includes(k.id)} onChange={() => toggleCat(k.id)} /> {k.name}</label>
                ))}
              </li>
            ))}
          </ul>
        </Card>

        {error && <Alert>{error}</Alert>}
        <Button onClick={save} disabled={pending || uploading}>{pending ? "Đang lưu…" : productId ? "Lưu thay đổi" : "Tạo sản phẩm"}</Button>
        {productId && <Button variant="ghost" className="text-warn" onClick={remove} disabled={pending}>Xoá sản phẩm</Button>}
      </div>
    </div>
  );
}

function VariantGenerator({ onGenerate }: { onGenerate: (sizes: string, colors: string) => void }) {
  const [open, setOpen] = useState(false);
  const [sizes, setSizes] = useState("S, M, L");
  const [colors, setColors] = useState("");
  if (!open) return <Button variant="secondary" type="button" onClick={() => setOpen(true)}>Tạo nhanh</Button>;
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Field label="Size"><Input value={sizes} onChange={(e) => setSizes(e.target.value)} className="h-8 w-32" /></Field>
      <Field label="Màu"><Input value={colors} onChange={(e) => setColors(e.target.value)} className="h-8 w-40" placeholder="Đen, Trắng" /></Field>
      <Button type="button" className="h-8" onClick={() => { onGenerate(sizes, colors); setOpen(false); }}>Thêm</Button>
    </div>
  );
}
