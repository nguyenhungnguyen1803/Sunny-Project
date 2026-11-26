"use client";
import { useEffect, useState } from "react";
import { ProductGrid } from "@/components/product-card";
import { Spinner } from "@/components/ui";
import { useWishlist } from "@/lib/wishlist";
import type { ProductCard } from "@/services/catalog";
import { getWishlistProductsAction } from "../actions";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<ProductCard[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getWishlistProductsAction(ids).then((rows) => {
      if (cancelled) return;
      // Keep the order the user added them in.
      setProducts(ids.map((id) => rows.find((r) => r.id === id)).filter((p): p is ProductCard => !!p));
    });
    return () => {
      cancelled = true;
    };
  }, [ids]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-16 pt-10 lg:px-12 lg:pt-14">
      <h1 className="mb-8 text-[28px] font-normal tracking-[0.04em] lg:text-[34px]">Yêu thích</h1>
      {products === null ? <Spinner /> : <ProductGrid products={products} empty="Bạn chưa thích sản phẩm nào." />}
    </div>
  );
}
