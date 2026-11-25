import Link from "next/link";
import { connection } from "next/server";
import { ProductGrid } from "@/components/product-card";
import { listActiveCategories, listProducts } from "@/services/catalog";

export default async function HomePage() {
  await connection();
  const [featured, newest, categories] = await Promise.all([
    listProducts({ featured: true, limit: 8 }),
    listProducts({ sortBy: "newest", limit: 8 }),
    listActiveCategories(),
  ]);
  const homeCategories = categories.filter((c) => c.showOnHomepage);

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-br from-brand/15 to-brand/5 px-8 py-16">
        <h1 className="max-w-lg text-4xl font-bold tracking-tight">Mặc đẹp mỗi ngày cùng Seame</h1>
        <p className="max-w-md text-zinc-600">Bộ sưu tập mới đã lên kệ. Miễn phí vận chuyển cho đơn từ 500.000₫.</p>
        <Link href="/products" className="rounded-md bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark">
          Mua ngay
        </Link>
      </section>

      {homeCategories.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Danh mục</h2>
          <div className="flex flex-wrap gap-3">
            {homeCategories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm hover:border-brand hover:text-brand"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Nổi bật</h2>
          <ProductGrid products={featured} />
        </section>
      )}

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Hàng mới về</h2>
          <Link href="/products" className="text-sm text-brand hover:underline">Xem tất cả →</Link>
        </div>
        <ProductGrid products={newest} empty="Cửa hàng chưa có sản phẩm. Vào trang quản trị để thêm." />
      </section>
    </div>
  );
}
