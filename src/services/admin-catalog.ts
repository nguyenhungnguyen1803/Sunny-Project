import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, ne, notInArray, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  categories,
  orderItems,
  productCategoryAssignment,
  productImages,
  products,
  productVariants,
} from "@/db/schema";
import { AppError } from "@/lib/errors";
import { slugify } from "@/lib/format";
import { syncProductStock } from "./inventory";

/** Ported from AdminController (products/categories) + ProductService create/update. */

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const categoryInput = z.object({
  name: z.string().trim().min(1, "Nhập tên danh mục").max(100),
  slug: z.string().trim().max(100).optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  parentId: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  showOnHomepage: z.boolean().default(false),
});
export type CategoryInput = z.input<typeof categoryInput>;

export async function adminListCategories() {
  const rows = await db
    .select({
      category: categories,
      productCount: count(productCategoryAssignment.productId),
    })
    .from(categories)
    .leftJoin(productCategoryAssignment, eq(productCategoryAssignment.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));
  return rows.map((r) => ({ ...r.category, productCount: r.productCount }));
}

export async function saveCategory(raw: CategoryInput, id?: number) {
  const data = categoryInput.parse(raw);
  const slug = slugify(data.slug || data.name);
  if (!slug) throw new AppError("Slug không hợp lệ");
  if (id != null && data.parentId === id) throw new AppError("Danh mục không thể là cha của chính nó");

  const [dup] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(id != null ? and(eq(categories.slug, slug), ne(categories.id, id)) : eq(categories.slug, slug));
  if (dup) throw new AppError(`Slug "${slug}" đã tồn tại`);

  const values = {
    name: data.name,
    slug,
    description: data.description || null,
    imageUrl: data.imageUrl || null,
    parentId: data.parentId ?? null,
    isActive: data.isActive,
    showOnHomepage: data.showOnHomepage,
  };
  if (id != null) {
    await db.update(categories).set(values).where(eq(categories.id, id));
    return id;
  }
  const [row] = await db.insert(categories).values(values).returning({ id: categories.id });
  return row.id;
}

export async function deleteCategory(id: number) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(productCategoryAssignment)
    .where(eq(productCategoryAssignment.categoryId, id));
  if (n > 0) throw new AppError("Danh mục đang có sản phẩm, hãy ẩn thay vì xoá");
  await db.update(categories).set({ parentId: null }).where(eq(categories.parentId, id));
  await db.delete(categories).where(eq(categories.id, id));
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const money = z.coerce.number().min(0);
/** "" / null / missing -> null; "123" or 123 -> 123. */
const optionalMoney = z
  .union([z.literal(""), z.null(), z.coerce.number().min(0)])
  .optional()
  .transform((v) => (v === "" || v == null ? null : v));

export const variantInput = z.object({
  id: z.number().int().positive().optional(),
  sku: z.string().trim().min(1, "Nhập SKU cho phân loại").max(100),
  size: z.string().trim().max(50).optional().or(z.literal("")),
  color: z.string().trim().max(50).optional().or(z.literal("")),
  material: z.string().trim().max(50).optional().or(z.literal("")),
  price: optionalMoney,
  salePrice: optionalMoney,
  costPrice: optionalMoney,
  stockQuantity: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const productInput = z
  .object({
    name: z.string().trim().min(1, "Nhập tên sản phẩm").max(255),
    slug: z.string().trim().max(255).optional().or(z.literal("")),
    sku: z.string().trim().min(1, "Nhập SKU").max(100),
    shortDescription: z.string().trim().max(500).optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    materialAndCare: z.string().optional().or(z.literal("")),
    sizeGuide: z.string().optional().or(z.literal("")),
    brand: z.string().trim().max(100).optional().or(z.literal("")),
    price: money,
    salePrice: optionalMoney,
    costPrice: optionalMoney,
    stockQuantity: z.coerce.number().int().min(0).default(0),
    minStockLevel: z.coerce.number().int().min(0).default(5),
    categoryIds: z.array(z.number().int().positive()).default([]),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    isNew: z.boolean().default(false),
    images: z
      .array(z.object({ imageUrl: z.string().url(), isPrimary: z.boolean().default(false) }))
      .default([]),
    variants: z.array(variantInput).default([]),
  })
  .refine((p) => p.salePrice == null || p.salePrice <= p.price, {
    message: "Giá khuyến mãi phải nhỏ hơn hoặc bằng giá gốc",
    path: ["salePrice"],
  });
export type ProductInput = z.input<typeof productInput>;

export async function adminListProducts(opts: { search?: string; page?: number; pageSize?: number } = {}) {
  const pageSize = opts.pageSize ?? 20;
  const page = Math.max(1, opts.page ?? 1);
  const q = opts.search?.trim();
  const cond = q ? or(ilike(products.name, `%${q}%`), ilike(products.sku, `%${q}%`)) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db.query.products.findMany({
      where: cond,
      orderBy: [desc(products.createdAt)],
      limit: pageSize,
      offset: (page - 1) * pageSize,
      with: {
        images: { columns: { imageUrl: true, isPrimary: true, sortOrder: true } },
        variants: { columns: { id: true } },
      },
    }),
    db.select({ total: count() }).from(products).where(cond),
  ]);
  return { rows, total, page, pageSize };
}

export async function adminGetProduct(id: number) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      images: { orderBy: [asc(productImages.sortOrder)] },
      variants: { orderBy: [asc(productVariants.id)] },
      categoryLinks: { columns: { categoryId: true } },
    },
  });
}

async function assertUnique(slug: string, sku: string, variantSkus: string[], productId?: number) {
  const notSelf = productId != null ? ne(products.id, productId) : undefined;
  const [slugDup] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), notSelf));
  if (slugDup) throw new AppError(`Slug "${slug}" đã được dùng`);
  const [skuDup] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.sku, sku), notSelf));
  if (skuDup) throw new AppError(`SKU "${sku}" đã được dùng`);

  if (new Set(variantSkus).size !== variantSkus.length) {
    throw new AppError("SKU của các phân loại bị trùng nhau");
  }
  if (variantSkus.length) {
    const [vDup] = await db
      .select({ sku: productVariants.sku })
      .from(productVariants)
      .where(
        and(
          inArray(productVariants.sku, variantSkus),
          productId != null ? ne(productVariants.productId, productId) : undefined,
        ),
      );
    if (vDup) throw new AppError(`SKU phân loại "${vDup.sku}" đã được dùng ở sản phẩm khác`);
  }
}

export async function saveProduct(raw: ProductInput, id?: number) {
  const data = productInput.parse(raw);
  const slug = slugify(data.slug || data.name);
  if (!slug) throw new AppError("Slug không hợp lệ");
  await assertUnique(slug, data.sku, data.variants.map((v) => v.sku), id);

  const values = {
    name: data.name,
    slug,
    sku: data.sku,
    shortDescription: data.shortDescription || null,
    description: data.description || null,
    materialAndCare: data.materialAndCare || null,
    sizeGuide: data.sizeGuide || null,
    brand: data.brand || null,
    price: data.price,
    salePrice: data.salePrice,
    costPrice: data.costPrice,
    stockQuantity: data.stockQuantity,
    minStockLevel: data.minStockLevel,
    categoryId: data.categoryIds[0] ?? null,
    isActive: data.isActive,
    isFeatured: data.isFeatured,
    isNew: data.isNew,
  };

  return db.transaction(async (tx) => {
    let productId: number;
    if (id != null) {
      const [row] = await tx.update(products).set(values).where(eq(products.id, id)).returning({ id: products.id });
      if (!row) throw new AppError("Không tìm thấy sản phẩm");
      productId = row.id;
    } else {
      const [row] = await tx.insert(products).values(values).returning({ id: products.id });
      productId = row.id;
    }

    // Categories (many-to-many)
    await tx.delete(productCategoryAssignment).where(eq(productCategoryAssignment.productId, productId));
    if (data.categoryIds.length) {
      await tx
        .insert(productCategoryAssignment)
        .values([...new Set(data.categoryIds)].map((categoryId) => ({ productId, categoryId })));
    }

    // Images: replace the list, keep order; exactly one primary.
    await tx.delete(productImages).where(eq(productImages.productId, productId));
    if (data.images.length) {
      const primaryIdx = Math.max(0, data.images.findIndex((i) => i.isPrimary));
      await tx.insert(productImages).values(
        data.images.map((img, i) => ({
          productId,
          imageUrl: img.imageUrl,
          isPrimary: i === primaryIdx,
          sortOrder: i,
        })),
      );
    }

    // Variants: update existing, insert new, remove (or deactivate) missing.
    const keepIds = data.variants.map((v) => v.id).filter((v): v is number => v != null);
    const removed = await tx
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(
        and(
          eq(productVariants.productId, productId),
          keepIds.length ? notInArray(productVariants.id, keepIds) : undefined,
        ),
      );
    if (removed.length) {
      const removedIds = removed.map((r) => r.id);
      const used = await tx
        .selectDistinct({ id: orderItems.productVariantId })
        .from(orderItems)
        .where(inArray(orderItems.productVariantId, removedIds));
      const usedIds = used.map((u) => u.id).filter((v): v is number => v != null);
      // Variants already in orders are deactivated, never deleted (keeps history).
      if (usedIds.length) {
        await tx.update(productVariants).set({ isActive: false }).where(inArray(productVariants.id, usedIds));
      }
      const deletable = removedIds.filter((rid) => !usedIds.includes(rid));
      if (deletable.length) await tx.delete(productVariants).where(inArray(productVariants.id, deletable));
    }

    for (const v of data.variants) {
      const vValues = {
        productId,
        sku: v.sku,
        name: [data.name, v.size, v.color].filter(Boolean).join(" - "),
        size: v.size || null,
        color: v.color || null,
        material: v.material || null,
        price: v.price,
        salePrice: v.salePrice,
        costPrice: v.costPrice,
        stockQuantity: v.stockQuantity,
        isActive: v.isActive,
      };
      if (v.id != null) {
        await tx
          .update(productVariants)
          .set(vValues)
          .where(and(eq(productVariants.id, v.id), eq(productVariants.productId, productId)));
      } else {
        await tx.insert(productVariants).values(vValues);
      }
    }
    if (data.variants.length) await syncProductStock(tx, productId);

    return productId;
  });
}

/** Products that were ever ordered are hidden instead of deleted. */
export async function deleteProduct(id: number) {
  const [{ n }] = await db.select({ n: count() }).from(orderItems).where(eq(orderItems.productId, id));
  if (n > 0) {
    await db.update(products).set({ isActive: false }).where(eq(products.id, id));
    return "hidden" as const;
  }
  await db.delete(products).where(eq(products.id, id));
  return "deleted" as const;
}
