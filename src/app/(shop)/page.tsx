import Link from "next/link";
import { Hero } from "@/components/hero";
import { Logo } from "@/components/logo";
import { perksFor } from "@/components/perks";
import { ProductRow } from "@/components/product-row";
import { listActiveCategories, listProducts } from "@/services/catalog";
import { getShippingConfig, getStoreConfig } from "@/services/config";
import { returnWindowHours } from "@/services/return-request";

export default async function HomePage() {
  const [newest, onSale, categories, store, shipping, returnHours] = await Promise.all([
    listProducts({ sortBy: "newest", limit: 12 }),
    listProducts({ onSale: true, limit: 12 }),
    listActiveCategories(),
    getStoreConfig(),
    getShippingConfig(),
    returnWindowHours(),
  ]);
  const returnDays = Math.max(1, Math.round(returnHours / 24));
  const homeCategories = categories.filter((c) => c.showOnHomepage);
  const categoryRows = await Promise.all(
    homeCategories.map(async (c) => ({ category: c, products: await listProducts({ categoryIds: [c.id], limit: 12 }) })),
  );
  const contact = store.zalo ? `https://zalo.me/${store.zalo}` : store.instagram || store.facebook || "";
  const name = store.name.toUpperCase();

  return (
    <>
      <ProductRow title="Hàng mới về" products={newest} viewAll="/products" priority />

      <Hero eyebrow={store.heroEyebrow} tagline={store.tagline} />

      {/* Buying policy */}
      <section className="mx-auto max-w-3xl px-5 py-16 text-center lg:py-20">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.2em]">Chính sách mua hàng</h2>
        <ul className="mt-6 space-y-2 text-[14px] leading-relaxed text-ink/75">
          {perksFor({ ...shipping, returnDays }).map((p) => (
            <li key={p.title}>{p.title}: {p.text.toLowerCase()}.</li>
          ))}
        </ul>
        <p className="mt-4 text-[14px] leading-relaxed text-ink/75">Chưa chắc size? Nhắn {name} để được tư vấn trước khi đặt nhé.</p>
      </section>

      <ProductRow title="Đang giảm giá" products={onSale} viewAll="/products?sale=1" />

      {categoryRows.map(({ category, products }) => (
        <ProductRow key={category.id} title={category.name} products={products} viewAll={`/products?category=${category.slug}`} />
      ))}

      {newest.length === 0 && (
        <p className="mx-auto max-w-[1400px] px-5 py-10 text-center text-[14px] text-ink-soft lg:px-12">
          Cửa hàng chưa có sản phẩm. Vào trang quản lý để thêm sản phẩm đầu tiên.
        </p>
      )}

      {/* Size advice: image left, text right */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-10 lg:px-12 lg:py-14">
        <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-16">
          <div className="flex aspect-[4/3] items-center justify-center bg-muted">
            <Logo className="h-[clamp(1.75rem,4vw,3rem)] opacity-20" />
          </div>
          <div className="max-w-md">
            <h2 className="text-[22px] tracking-[0.04em] lg:text-[26px]">Tư vấn chọn size cùng {name}</h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink/75">
              Gửi chiều cao, cân nặng và số đo cho shop, {name} sẽ gợi ý size vừa nhất. Đổi size trong {returnDays} ngày nếu chưa vừa.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {contact && (
                <a href={contact} className="inline-flex h-12 items-center bg-brand px-8 text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
                  Nhắn tin cho shop
                </a>
              )}
              <Link href="/policies/doi-hang" className="inline-flex h-12 items-center border border-ink px-8 text-[13px] tracking-[0.08em] hover:outline hover:outline-1">
                Xem chính sách đổi hàng
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
