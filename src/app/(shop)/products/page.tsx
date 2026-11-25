import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { cn } from "@/components/ui";
import {
  getCategoryBySlug,
  listActiveCategories,
  listProducts,
  type ProductSort,
} from "@/services/catalog";

export const metadata: Metadata = { title: "Sản phẩm" };

const SORTS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
];

const PRICE_RANGES = [
  { label: "Dưới 200k", min: undefined, max: 200_000 },
  { label: "200k – 500k", min: 200_000, max: 500_000 },
  { label: "500k – 1 triệu", min: 500_000, max: 1_000_000 },
  { label: "Trên 1 triệu", min: 1_000_000, max: undefined },
];

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : undefined;
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;
  const q = str(sp.q);
  const categorySlug = str(sp.category);
  const sort = (SORTS.find((s) => s.value === str(sp.sort))?.value ?? "newest") as ProductSort;
  const min = str(sp.min) ? Number(sp.min) : undefined;
  const max = str(sp.max) ? Number(sp.max) : undefined;
  const onlyNew = str(sp.new) === "1";

  const [categories, category] = await Promise.all([
    listActiveCategories(),
    categorySlug ? getCategoryBySlug(categorySlug) : null,
  ]);
  const products = await listProducts({
    categoryIds: category ? [category.id] : undefined,
    search: q,
    sortBy: sort,
    minPrice: Number.isFinite(min) ? min : undefined,
    maxPrice: Number.isFinite(max) ? max : undefined,
    isNew: onlyNew || undefined,
  });

  const href = (patch: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const merged = { q, category: categorySlug, sort, min, max, new: onlyNew ? "1" : undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") next.set(k, String(v));
    const s = next.toString();
    return s ? `/products?${s}` : "/products";
  };

  const roots = categories.filter((c) => c.parentId == null);
  const childrenOf = (id: number) => categories.filter((c) => c.parentId === id);

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <aside className="flex flex-col gap-6 text-sm">
        <div>
          <h2 className="mb-2 font-semibold">Danh mục</h2>
          <ul className="flex flex-col gap-1">
            <li>
              <Link href={href({ category: undefined })} className={cn("hover:text-brand", !category && "font-semibold text-brand")}>
                Tất cả
              </Link>
            </li>
            {roots.map((c) => (
              <li key={c.id}>
                <Link href={href({ category: c.slug })} className={cn("hover:text-brand", category?.id === c.id && "font-semibold text-brand")}>
                  {c.name}
                </Link>
                {childrenOf(c.id).length > 0 && (
                  <ul className="ml-3 mt-1 flex flex-col gap-1 border-l border-zinc-200 pl-3">
                    {childrenOf(c.id).map((ch) => (
                      <li key={ch.id}>
                        <Link href={href({ category: ch.slug })} className={cn("hover:text-brand", category?.id === ch.id && "font-semibold text-brand")}>
                          {ch.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-semibold">Khoảng giá</h2>
          <ul className="flex flex-col gap-1">
            {PRICE_RANGES.map((r) => {
              const active = r.min === min && r.max === max;
              return (
                <li key={r.label}>
                  <Link
                    href={active ? href({ min: undefined, max: undefined }) : href({ min: r.min, max: r.max })}
                    className={cn("hover:text-brand", active && "font-semibold text-brand")}
                  >
                    {r.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">
            {q ? `Kết quả cho “${q}”` : category ? category.name : onlyNew ? "Hàng mới" : "Tất cả sản phẩm"}
            <span className="ml-2 text-base font-normal text-zinc-500">({products.length})</span>
          </h1>
          <div className="flex gap-2 text-sm">
            {SORTS.map((s) => (
              <Link
                key={s.value}
                href={href({ sort: s.value })}
                className={cn(
                  "rounded-full border px-3 py-1",
                  s.value === sort ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white hover:border-brand",
                )}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
        <ProductGrid products={products} empty="Không tìm thấy sản phẩm phù hợp." />
      </section>
    </div>
  );
}
