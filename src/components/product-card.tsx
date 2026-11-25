import Image from "next/image";
import Link from "next/link";
import { formatVnd } from "@/lib/format";
import type { ProductCard as Card } from "@/services/catalog";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product }: { product: Card }) {
  const discount =
    product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;
  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col gap-2">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-100">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">Chưa có ảnh</div>
        )}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.isNew && <span className="rounded bg-zinc-900 px-2 py-0.5 text-xs text-white">Mới</span>}
          {discount > 0 && <span className="rounded bg-red-600 px-2 py-0.5 text-xs text-white">-{discount}%</span>}
        </div>
        <WishlistButton productId={product.id} className="absolute right-2 top-2" />
        {!product.inStock && (
          <div className="absolute inset-x-0 bottom-0 bg-black/60 py-1.5 text-center text-xs text-white">Hết hàng</div>
        )}
      </div>
      <h3 className="line-clamp-2 text-sm text-zinc-800 group-hover:text-brand">{product.name}</h3>
      <div className="flex items-baseline gap-2">
        <span className="font-semibold">{formatVnd(product.price)}</span>
        {discount > 0 && <span className="text-xs text-zinc-400 line-through">{formatVnd(product.originalPrice)}</span>}
      </div>
    </Link>
  );
}

export function ProductGrid({ products, empty = "Không có sản phẩm nào." }: { products: Card[]; empty?: string }) {
  if (!products.length) return <p className="py-12 text-center text-zinc-500">{empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
