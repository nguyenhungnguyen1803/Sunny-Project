import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  productCategoryAssignment,
  productImages,
  products,
  productVariants,
} from "@/db/schema";
import { listPrice, primaryImage, unitPrice } from "@/lib/pricing";

/** Ported from ProductServiceImpl / CategoryController (public, read-only). */

export type ProductCard = {
  id: number;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  imageUrl: string | null;
  /** Second photo, shown on hover (SEAME product card). */
  hoverImageUrl: string | null;
  /** Distinct variant colours, for the image placeholder tint. */
  colors: string[];
  isNew: boolean;
  inStock: boolean;
};

export type ProductSort = "newest" | "price_asc" | "price_desc";

export type ProductFilters = {
  categoryIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: ProductSort;
  search?: string;
  featured?: boolean;
  isNew?: boolean;
  /** Only products with a sale price below the list price. */
  onSale?: boolean;
  limit?: number;
};

export async function listActiveCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.name));
}

export async function getCategoryBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(categories)
    .where(and(eq(categories.slug, slug), eq(categories.isActive, true)))
    .limit(1);
  return row ?? null;
}

/** A category id plus all of its descendants (Sunny: getAllCategoryIds). */
async function expandCategoryIds(ids: number[]): Promise<number[]> {
  if (!ids.length) return [];
  const rows = await db.execute<{ id: number }>(sql`
    with recursive tree as (
      select id from ${categories} where id in ${ids}
      union
      select c.id from ${categories} c join tree t on c.parent_id = t.id
    )
    select id::int as id from tree
  `);
  return rows.map((r) => Number(r.id));
}

const effectivePrice = sql<number>`coalesce(nullif(${products.salePrice}, 0), ${products.price})`;

export async function listProducts(filters: ProductFilters = {}): Promise<ProductCard[]> {
  const where: SQL[] = [eq(products.isActive, true)];

  if (filters.categoryIds?.length) {
    const ids = await expandCategoryIds(filters.categoryIds);
    if (!ids.length) return [];
    where.push(
      or(
        inArray(products.categoryId, ids),
        inArray(
          products.id,
          db
            .select({ id: productCategoryAssignment.productId })
            .from(productCategoryAssignment)
            .where(inArray(productCategoryAssignment.categoryId, ids)),
        ),
      )!,
    );
  }
  if (filters.minPrice != null) where.push(gte(effectivePrice, filters.minPrice));
  if (filters.maxPrice != null) where.push(lte(effectivePrice, filters.maxPrice));
  if (filters.search?.trim()) {
    const q = `%${filters.search.trim()}%`;
    where.push(or(ilike(products.name, q), ilike(products.sku, q), ilike(products.brand, q))!);
  }
  if (filters.featured) where.push(eq(products.isFeatured, true));
  if (filters.isNew) where.push(eq(products.isNew, true));
  if (filters.onSale) where.push(sql`${products.salePrice} > 0 and ${products.salePrice} < ${products.price}`);

  const order =
    filters.sortBy === "price_asc"
      ? [asc(effectivePrice)]
      : filters.sortBy === "price_desc"
        ? [desc(effectivePrice)]
        : [desc(products.createdAt)];

  const rows = await db.query.products.findMany({
    where: and(...where),
    orderBy: order,
    limit: filters.limit,
    with: {
      images: { columns: { imageUrl: true, isPrimary: true, sortOrder: true } },
      variants: {
        where: eq(productVariants.isActive, true),
        columns: { stockQuantity: true, color: true },
      },
    },
  });

  return rows.map(toCard);
}

function toCard(p: {
  id: number;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  isNew: boolean;
  stockQuantity: number;
  images: { imageUrl: string; isPrimary: boolean; sortOrder: number }[];
  variants: { stockQuantity: number; color?: string | null }[];
}): ProductCard {
  const stock = p.variants.length
    ? p.variants.reduce((s, v) => s + v.stockQuantity, 0)
    : p.stockQuantity;
  const ordered = [...p.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: unitPrice(p),
    originalPrice: listPrice(p),
    imageUrl: primaryImage(p.images),
    hoverImageUrl: ordered[1]?.imageUrl ?? null,
    colors: [...new Set(p.variants.map((v) => v.color).filter((c): c is string => !!c))],
    isNew: p.isNew,
    inStock: stock > 0,
  };
}

export function getProductBySlug(slug: string) {
  return loadPublicProduct(eq(products.slug, slug));
}

export function getProductById(id: number) {
  return loadPublicProduct(eq(products.id, id));
}

async function loadPublicProduct(cond: SQL) {
  const product = await db.query.products.findFirst({
    where: and(cond, eq(products.isActive, true)),
    with: {
      images: { orderBy: [desc(productImages.isPrimary), asc(productImages.sortOrder)] },
      variants: {
        where: eq(productVariants.isActive, true),
        orderBy: [asc(productVariants.id)],
      },
      category: true,
      categoryLinks: { columns: { categoryId: true } },
    },
  });
  if (!product) return null;

  // Never ship cost prices to the browser.
  const { costPrice: _cost, ...publicProduct } = product;
  void _cost;
  return {
    ...publicProduct,
    variants: product.variants.map(({ costPrice: _c, ...v }) => {
      void _c;
      return v;
    }),
    categoryIds: [
      ...new Set(
        [product.categoryId, ...product.categoryLinks.map((l) => l.categoryId)].filter(
          (id): id is number => id != null,
        ),
      ),
    ],
  };
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

/** Same categories, excluding the product itself (Sunny: getRelatedProducts). */
export async function listRelatedProducts(productId: number, categoryIds: number[], limit = 4) {
  if (!categoryIds.length) return [];
  const cards = await listProducts({ categoryIds, limit: limit + 1 });
  return cards.filter((c) => c.id !== productId).slice(0, limit);
}

/** For the wishlist page (ids come from localStorage). */
export async function listProductsByIds(ids: number[]): Promise<ProductCard[]> {
  if (!ids.length) return [];
  const rows = await db.query.products.findMany({
    where: and(inArray(products.id, ids.slice(0, 100)), eq(products.isActive, true)),
    with: {
      images: { columns: { imageUrl: true, isPrimary: true, sortOrder: true } },
      variants: { where: eq(productVariants.isActive, true), columns: { stockQuantity: true, color: true } },
    },
  });
  return rows.map(toCard);
}
