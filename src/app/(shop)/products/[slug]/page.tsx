import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-card";
import { getProductBySlug, listRelatedProducts } from "@/services/catalog";
import { ProductGallery } from "./product-gallery";
import { ProductPurchase } from "./product-purchase";
import { ProductReviews } from "./product-reviews";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return product
    ? { title: product.name, description: product.shortDescription ?? undefined }
    : { title: "Không tìm thấy sản phẩm" };
}

export default async function ProductDetailPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const related = await listRelatedProducts(product.id, product.categoryIds);

  return (
    <div className="flex flex-col gap-14">
      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images.map((i) => i.imageUrl)} name={product.name} />
        <div className="flex flex-col gap-5">
          <div>
            {product.brand && <p className="text-sm uppercase tracking-wide text-zinc-500">{product.brand}</p>}
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            <p className="mt-1 text-xs text-zinc-500">SKU: {product.sku}</p>
          </div>
          {product.shortDescription && <p className="text-zinc-700">{product.shortDescription}</p>}
          <ProductPurchase
            product={{
              id: product.id,
              price: product.price,
              salePrice: product.salePrice,
              stockQuantity: product.stockQuantity,
            }}
            variants={product.variants.map((v) => ({
              id: v.id,
              size: v.size,
              color: v.color,
              price: v.price,
              salePrice: v.salePrice,
              stockQuantity: v.stockQuantity,
            }))}
          />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {[
          ["Mô tả sản phẩm", product.description],
          ["Chất liệu & bảo quản", product.materialAndCare],
          ["Hướng dẫn chọn size", product.sizeGuide],
        ]
          .filter(([, body]) => body)
          .map(([title, body]) => (
            <section key={title} className="rounded-lg border border-zinc-200 bg-white p-5">
              <h2 className="mb-2 font-semibold">{title}</h2>
              <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">{body}</div>
            </section>
          ))}
      </div>

      <ProductReviews productId={product.id} />

      {related.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Có thể bạn cũng thích</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
