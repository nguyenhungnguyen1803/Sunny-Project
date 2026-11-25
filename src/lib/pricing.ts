type Priced = { price: number | null; salePrice: number | null };

/**
 * Unit price actually charged. Same rule as Sunny's OrderServiceImpl.getUnitPrice:
 * variant sale > product sale > variant price > product price.
 */
export function unitPrice(product: Priced, variant?: Priced | null): number {
  const sale =
    variant?.salePrice && variant.salePrice > 0 ? variant.salePrice : product.salePrice;
  if (sale && sale > 0) return sale;
  const list = variant?.price && variant.price > 0 ? variant.price : product.price;
  return list ?? 0;
}

/** List (pre-sale) price for strike-through display. */
export function listPrice(product: Priced, variant?: Priced | null): number {
  return (variant?.price && variant.price > 0 ? variant.price : product.price) ?? 0;
}

/** Cost price snapshot (variant first, then product). */
export function costPrice(
  product: { costPrice: number | null },
  variant?: { costPrice: number | null } | null,
): number | null {
  return variant?.costPrice ?? product.costPrice ?? null;
}

export function primaryImage(images: { imageUrl: string; isPrimary: boolean; sortOrder: number }[]) {
  if (!images.length) return null;
  return (
    images.find((i) => i.isPrimary)?.imageUrl ??
    [...images].sort((a, b) => a.sortOrder - b.sortOrder)[0].imageUrl
  );
}
