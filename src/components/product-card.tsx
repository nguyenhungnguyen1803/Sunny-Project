import Link from "next/link";
import type { ProductCard as Card } from "@/services/catalog";
import { discountPercent, Price } from "./price";
import { ProductImage } from "./product-image";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product, priority }: { product: Card; priority?: boolean }) {
  const off = discountPercent(product.price, product.originalPrice);
  const soldOut = !product.inStock;
  return (
    <article className="group relative">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative">
          <ProductImage
            src={product.imageUrl}
            hoverSrc={product.hoverImageUrl}
            alt={product.name}
            priority={priority}
            tone={product.colors[0]}
          />
          {(soldOut || off > 0 || product.isNew) && (
            <span
              className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-[11px] tracking-[0.06em] ${
                soldOut ? "bg-surface text-ink ring-1 ring-ink/15" : off > 0 ? "bg-brand text-white" : "bg-surface text-ink"
              }`}
            >
              {soldOut ? "Hết hàng" : off > 0 ? "Sale" : "Mới"}
            </span>
          )}
        </div>
        <div className="mt-3 space-y-1">
          <h3 className="text-[14px] leading-snug tracking-[0.04em] group-hover:underline group-hover:underline-offset-4">
            {product.name}
          </h3>
          <Price price={product.price} compareAt={product.originalPrice} />
        </div>
      </Link>
      <WishlistButton productId={product.id} className="absolute right-1 top-1 opacity-0 transition group-hover:opacity-100 focus:opacity-100 aria-pressed:opacity-100" />
    </article>
  );
}

/** Grid used on the collection and wishlist pages. */
export function ProductGrid({ products, empty = "Không có sản phẩm nào phù hợp." }: { products: Card[]; empty?: string }) {
  if (!products.length) return <p className="py-24 text-center text-[15px] text-ink-soft">{empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
