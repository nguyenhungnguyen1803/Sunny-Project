import "server-only";
import { and, avg, count, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders, reviewImages, reviews } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { notifyStaff } from "./notification";

/** Ported from Sunny's ReviewServiceImpl. */

/** Only accept images from our own Storage bucket, inside the reviewer's folder. */
function reviewImageUrl(userId: string) {
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/reviews/${userId}/`;
  return z.string().url().refine((u) => u.startsWith(base), "Ảnh không hợp lệ");
}

export const reviewInput = z.object({
  orderId: z.number().int().positive(),
  productId: z.number().int().positive(),
  rating: z.number().int().min(1, "Chọn số sao").max(5),
  comment: z.string().trim().max(2000).optional().or(z.literal("")),
  images: z.array(z.string()).max(5, "Tối đa 5 ảnh").default([]),
});
export type ReviewInput = z.input<typeof reviewInput>;

export async function submitReview(userId: string, raw: ReviewInput) {
  const data = reviewInput.parse(raw);
  const images = z.array(reviewImageUrl(userId)).parse(data.images);

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, data.orderId),
    with: { items: { columns: { productId: true, size: true, color: true } } },
  });
  if (!order) throw new AppError("Đơn hàng không tồn tại");
  if (order.userId !== userId) throw new AppError("Đơn hàng không thuộc về bạn.");
  if (order.status !== "DELIVERED") {
    throw new AppError("Chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã giao.");
  }
  const item = order.items.find((i) => i.productId === data.productId);
  if (!item) throw new AppError("Sản phẩm không có trong đơn hàng này.");

  const [dup] = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.productId, data.productId), eq(reviews.orderId, data.orderId)));
  if (dup) throw new AppError("Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi.");

  return db.transaction(async (tx) => {
    const [review] = await tx
      .insert(reviews)
      .values({
        userId,
        productId: data.productId,
        orderId: data.orderId,
        rating: data.rating,
        comment: data.comment || null,
        purchasedSize: item.size,
        purchasedColor: item.color,
      })
      .returning();
    if (images.length) {
      await tx.insert(reviewImages).values(images.map((imageUrl) => ({ reviewId: review.id, imageUrl })));
    }
    await notifyStaff(
      {
        title: "Đánh giá mới từ khách hàng",
        message: `Đánh giá ${data.rating} sao cho đơn #${order.orderNumber}`,
        type: "REVIEW_NEW",
        targetUrl: "/admin/reviews",
      },
      tx,
    );
    return review;
  });
}

/** Public reviews of a product + rating summary. */
export async function listProductReviews(productId: number) {
  const where = and(eq(reviews.productId, productId), eq(reviews.isActive, true));
  const [rows, [summary], dist] = await Promise.all([
    db.query.reviews.findMany({
      where,
      orderBy: [desc(reviews.createdAt)],
      limit: 50,
      with: {
        images: { columns: { imageUrl: true } },
        user: { columns: { firstName: true, lastName: true, avatarUrl: true } },
      },
    }),
    db.select({ count: count(), average: avg(reviews.rating) }).from(reviews).where(where),
    db.select({ rating: reviews.rating, n: count() }).from(reviews).where(where).groupBy(reviews.rating),
  ]);
  return {
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      adminReply: r.adminReply,
      purchasedSize: r.purchasedSize,
      purchasedColor: r.purchasedColor,
      createdAt: r.createdAt,
      images: r.images.map((i) => i.imageUrl),
      // Show first name + initial of last name only.
      userName: [r.user.firstName, r.user.lastName ? `${r.user.lastName[0]}.` : null].filter(Boolean).join(" ") || "Khách hàng",
    })),
    count: summary.count,
    average: summary.average ? Number(summary.average) : 0,
    distribution: Object.fromEntries(dist.map((d) => [d.rating, d.n])) as Record<number, number>,
  };
}

/** Which products of this order the user may still review (Sunny: getReviewStatus). */
export async function reviewStatusForOrder(userId: string, orderId: number) {
  const done = await db
    .select({ productId: reviews.productId, rating: reviews.rating })
    .from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.orderId, orderId)));
  return new Map(done.map((d) => [d.productId, d.rating]));
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function adminListReviews(opts: { rating?: number; hidden?: boolean; unreplied?: boolean } = {}) {
  return db.query.reviews.findMany({
    where: and(
      opts.rating ? eq(reviews.rating, opts.rating) : undefined,
      opts.hidden != null ? eq(reviews.isActive, !opts.hidden) : undefined,
      opts.unreplied ? sql`${reviews.adminReply} is null` : undefined,
    ),
    orderBy: [desc(reviews.createdAt)],
    limit: 200,
    with: {
      images: { columns: { imageUrl: true } },
      user: { columns: { firstName: true, lastName: true, email: true } },
      product: { columns: { name: true, slug: true } },
    },
  });
}

export async function replyReview(reviewId: number, reply: string) {
  const text = z.string().trim().max(2000).parse(reply);
  const [row] = await db
    .update(reviews)
    .set({ adminReply: text || null })
    .where(eq(reviews.id, reviewId))
    .returning({ id: reviews.id });
  if (!row) throw new AppError("Đánh giá không tồn tại");
}

export async function toggleReview(reviewId: number) {
  const [row] = await db
    .update(reviews)
    .set({ isActive: sql`not ${reviews.isActive}` })
    .where(eq(reviews.id, reviewId))
    .returning({ id: reviews.id });
  if (!row) throw new AppError("Đánh giá không tồn tại");
}

/** Average rating per product, for cards (one query for a whole grid). */
export async function ratingsFor(productIds: number[]) {
  if (!productIds.length) return new Map<number, { average: number; count: number }>();
  const rows = await db
    .select({ productId: reviews.productId, average: avg(reviews.rating), count: count() })
    .from(reviews)
    .where(and(inArray(reviews.productId, productIds), eq(reviews.isActive, true)))
    .groupBy(reviews.productId);
  return new Map(rows.map((r) => [r.productId, { average: Number(r.average), count: r.count }]));
}

