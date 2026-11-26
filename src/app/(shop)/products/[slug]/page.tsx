import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Perks, perksFor } from "@/components/perks";
import { discountPercent } from "@/components/price";
import { ProductRow } from "@/components/product-row";
import { POLICIES } from "@/lib/policies";
import { listPrice, unitPrice } from "@/lib/pricing";
import { getProductBySlug, listProducts, listRelatedProducts } from "@/services/catalog";
import { getShippingConfig, getStoreConfig } from "@/services/config";
import { returnWindowHours } from "@/services/return-request";
import { listProductReviews } from "@/services/review";
import { ProductGallery } from "./product-gallery";
import { ProductPurchase } from "./product-purchase";
import { ProductReviews, stars } from "./product-reviews";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return product
    ? { title: product.name, description: product.shortDescription ?? undefined, openGraph: { images: product.images.slice(0, 1).map((i) => i.imageUrl) } }
    : { title: "Không tìm thấy sản phẩm" };
}

function Accordion({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="border-b border-line">
      <summary className="flex cursor-pointer items-center justify-between py-4 text-[14px] tracking-[0.04em]">
        {title}
        <svg className="chevron transition-transform duration-300" width="12" height="12" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden>
          <path d="M1.5 3.5 5 7l3.5-3.5" />
        </svg>
      </summary>
      <div className="pb-5 text-[14px] leading-relaxed text-ink/75">{children}</div>
    </details>
  );
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const [related, reviews, store, shipping, returnHours] = await Promise.all([
    listRelatedProducts(product.id, product.categoryIds, 8),
    listProductReviews(product.id),
    getStoreConfig(),
    getShippingConfig(),
    returnWindowHours(),
  ]);
  const more = related.length < 4 ? (await listProducts({ limit: 9 })).filter((p) => p.id !== product.id && !related.some((r) => r.id === p.id)) : [];
  const suggestions = [...related, ...more].slice(0, 8);

  const price = unitPrice(product);
  const off = discountPercent(price, listPrice(product));
  const soldOut = product.variants.length ? product.variants.every((v) => v.stockQuantity <= 0) : product.stockQuantity <= 0;
  const images = product.images.map((i) => i.imageUrl);

  return (
    <>
      <div className="mx-auto w-full max-w-[1400px] px-5 pb-10 pt-6 lg:px-12 lg:pt-10">
        <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] lg:gap-16">
          <ProductGallery images={images} name={product.name} tone={product.variants[0]?.color ?? undefined} />

          <div className="md:sticky md:top-28 md:max-w-[440px] md:self-start">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">{product.brand || store.name}</p>
            <h1 className="mt-2 text-[28px] font-normal leading-tight tracking-[0.04em] lg:text-[34px]">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {(soldOut || off > 0) && (
                <span className={`rounded-full px-3 py-1 text-[11px] tracking-[0.06em] ${soldOut ? "ring-1 ring-ink/15" : "bg-brand text-white"}`}>
                  {soldOut ? "Hết hàng" : `Sale −${off}%`}
                </span>
              )}
              {reviews.count > 0 && (
                <a href="#reviews" className="text-[13px] text-ink/75 hover:underline hover:underline-offset-4">
                  <span className="tracking-[0.1em] text-ink">{stars(reviews.average)}</span> {reviews.average.toFixed(1)} · {reviews.count} đánh giá
                </a>
              )}
            </div>
            {product.shortDescription && <p className="mt-4 text-[14px] leading-relaxed text-ink/75">{product.shortDescription}</p>}

            <div className="mt-6">
              <ProductPurchase
                product={{ id: product.id, name: product.name, image: images[0] ?? null, price: product.price, salePrice: product.salePrice, stockQuantity: product.stockQuantity }}
                variants={product.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, price: v.price, salePrice: v.salePrice, stockQuantity: v.stockQuantity }))}
              />
            </div>

            <div className="mt-8">
              <Perks perks={perksFor({ ...shipping, returnDays: Math.max(1, Math.round(returnHours / 24)) })} />
            </div>

            <div className="mt-8 border-t border-line">
              {product.description && (
                <Accordion title="Mô tả" open>
                  <p className="whitespace-pre-line">{product.description}</p>
                </Accordion>
              )}
              {product.materialAndCare && (
                <Accordion title="Chất liệu & bảo quản">
                  <p className="whitespace-pre-line">{product.materialAndCare}</p>
                </Accordion>
              )}
              {product.sizeGuide && (
                <Accordion title="Hướng dẫn chọn size">
                  <p className="whitespace-pre-line">{product.sizeGuide}</p>
                </Accordion>
              )}
              {(["doi-hang", "van-chuyen"] as const).map((key) => (
                <Accordion key={key} title={POLICIES[key].title}>
                  <ul className="space-y-1.5">
                    {POLICIES[key].sections.flatMap((s) => s.body).slice(0, 4).map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                  <Link href={`/policies/${key}`} className="mt-3 inline-block text-ink underline underline-offset-4">Xem đầy đủ</Link>
                </Accordion>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ProductReviews data={reviews} />
      <ProductRow title="Có thể bạn cũng thích" products={suggestions} />
    </>
  );
}
