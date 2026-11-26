import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { getCategoryBySlug, listActiveCategories, listProducts, type ProductSort } from "@/services/catalog";

export const metadata: Metadata = { title: "Cửa hàng" };

const SORTS: { value: "" | ProductSort; label: string }[] = [
  { value: "", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: thấp đến cao" },
  { value: "price_desc", label: "Giá: cao đến thấp" },
];

const PRICE_RANGES = [
  { key: "duoi-200", label: "Dưới 200k", min: undefined, max: 200_000 },
  { key: "200-500", label: "200k – 500k", min: 200_000, max: 500_000 },
  { key: "500-1tr", label: "500k – 1 triệu", min: 500_000, max: 1_000_000 },
  { key: "tren-1tr", label: "Trên 1 triệu", min: 1_000_000, max: undefined },
] as const;

type Search = { q?: string; category?: string; sale?: string; new?: string; sort?: string; price?: string };

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

function href(base: Search, patch: Partial<Search>) {
  const next = { ...base, ...patch };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function CollectionPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;
  const params: Search = {
    q: str(sp.q)?.trim() || undefined,
    category: str(sp.category),
    sale: str(sp.sale) === "1" ? "1" : undefined,
    new: str(sp.new) === "1" ? "1" : undefined,
    sort: SORTS.some((s) => s.value && s.value === str(sp.sort)) ? str(sp.sort) : undefined,
    price: PRICE_RANGES.some((r) => r.key === str(sp.price)) ? str(sp.price) : undefined,
  };
  const range = PRICE_RANGES.find((r) => r.key === params.price);

  const [categories, category] = await Promise.all([
    listActiveCategories(),
    params.category ? getCategoryBySlug(params.category) : null,
  ]);
  const products = await listProducts({
    categoryIds: category ? [category.id] : undefined,
    search: params.q,
    sortBy: (params.sort as ProductSort) || "newest",
    onSale: !!params.sale,
    isNew: !!params.new,
    minPrice: range?.min,
    maxPrice: range?.max,
  });

  const roots = categories.filter((c) => c.parentId == null);
  const title = params.q
    ? `Kết quả cho “${params.q}”`
    : category?.name ?? (params.sale ? "Đang giảm giá" : params.new ? "Hàng mới về" : "Tất cả sản phẩm");
  const tab = (on: boolean) =>
    `whitespace-nowrap text-[13px] tracking-[0.06em] ${on ? "text-ink underline underline-offset-[6px]" : "text-ink/60 hover:text-ink"}`;
  const keep = { sort: params.sort, price: params.price };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-16 pt-10 lg:px-12 lg:pt-14">
      <h1 className="text-[28px] font-normal tracking-[0.04em] lg:text-[34px]">{title}</h1>
      {category?.description && <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink/75">{category.description}</p>}

      {/* Filter bar */}
      <div className="mt-8 flex flex-col gap-4 border-b border-line pb-4 md:flex-row md:items-center md:justify-between">
        <nav className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Lọc">
          <Link href={href(keep, {})} className={tab(!category && !params.sale && !params.new)}>Tất cả</Link>
          <Link href={href(keep, { sale: "1" })} className={tab(!!params.sale && !category)}>Sale</Link>
          <Link href={href(keep, { new: "1" })} className={tab(!!params.new && !category)}>Hàng mới</Link>
          {roots.map((c) => (
            <Link key={c.id} href={href(keep, { category: c.slug })} className={tab(category?.id === c.id || category?.parentId === c.id)}>
              {c.name}
            </Link>
          ))}
        </nav>

        <form className="flex flex-wrap items-center gap-3 text-[13px] text-ink/70">
          {params.category && <input type="hidden" name="category" value={params.category} />}
          {params.sale && <input type="hidden" name="sale" value="1" />}
          {params.new && <input type="hidden" name="new" value="1" />}
          {params.q && <input type="hidden" name="q" value={params.q} />}
          <label htmlFor="price">Giá:</label>
          <select id="price" name="price" defaultValue={params.price ?? ""} className="border-0 bg-transparent py-1 pr-1 text-ink outline-none">
            <option value="">Tất cả</option>
            {PRICE_RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </select>
          <label htmlFor="sort">Sắp xếp:</label>
          <select id="sort" name="sort" defaultValue={params.sort ?? ""} className="border-0 bg-transparent py-1 pr-1 text-ink outline-none">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button type="submit" className="underline underline-offset-4">Áp dụng</button>
          <span className="ml-2 text-ink-soft">{products.length} sản phẩm</span>
        </form>
      </div>

      {/* Sub-categories of the selected category */}
      {category && categories.some((c) => c.parentId === (category.parentId ?? category.id)) && (
        <nav className="mt-4 flex flex-wrap gap-2 text-[13px]" aria-label="Danh mục con">
          {categories
            .filter((c) => c.parentId === (category.parentId ?? category.id))
            .map((c) => (
              <Link key={c.id} href={href(keep, { category: c.slug })}
                className={`border px-4 py-1.5 tracking-[0.04em] ${c.id === category.id ? "border-brand bg-brand text-white" : "border-ink/25 hover:border-ink"}`}>
                {c.name}
              </Link>
            ))}
        </nav>
      )}

      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-[15px] text-ink-soft">Không có sản phẩm nào phù hợp.</p>
          <Link href="/products" className="mt-6 inline-flex h-12 items-center bg-brand px-8 text-[13px] tracking-[0.08em] text-white">
            Xem tất cả sản phẩm
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
      )}
    </div>
  );
}
