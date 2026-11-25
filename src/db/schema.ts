/**
 * Seame database schema (Postgres / Supabase).
 *
 * Ported from the Sunny JPA entities in legacy/src/main/java/com/sunny/entity.
 * Differences from Sunny:
 * - `users` -> `profiles`, keyed by the Supabase `auth.users` uuid. Password,
 *   google_id and provider live in Supabase Auth, not here.
 * - Every user reference is a uuid; other tables keep bigint identity ids.
 * - `return_requests.image_urls` is a text[] instead of a JSON string.
 * - `inventory_movements.movement_type` includes AUDIT_ADJUSTMENT (the Java
 *   enum had it, the old SQL file did not).
 */
import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
  check,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";

// ---------- helpers ----------
const id = () => bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();
const ref = (name: string) => bigint(name, { mode: "number" });
const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" });
const ts = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => ts("created_at").notNull().defaultNow();
const updatedAt = () =>
  ts("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------- enums ----------
export const userRole = pgEnum("user_role", ["CUSTOMER", "ADMIN", "STAFF"]);
export const orderStatus = pgEnum("order_status", [
  "PENDING",
  "PROCESSING",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);
export const paymentStatus = pgEnum("payment_status", ["PENDING", "PAID", "FAILED", "REFUNDED"]);
export const paymentMethod = pgEnum("payment_method", ["COD", "INTERNET_BANKING"]);
export const transactionStatus = pgEnum("transaction_status", ["PENDING", "COMPLETED", "FAILED"]);
export const discountType = pgEnum("discount_type", ["PERCENTAGE", "FIXED_AMOUNT"]);
export const returnStatus = pgEnum("return_status", ["PENDING", "APPROVED", "REJECTED", "COMPLETED"]);
export const purchaseOrderStatus = pgEnum("purchase_order_status", [
  "DRAFT",
  "INSPECTING",
  "CONFIRMED",
  "RECEIVED",
  "CANCELLED",
]);
export const auditStatus = pgEnum("audit_status", ["DRAFT", "PENDING", "APPROVED", "REJECTED"]);
export const movementType = pgEnum("movement_type", ["IMPORT", "EXPORT", "AUDIT_ADJUSTMENT"]);
export const stockNotificationStatus = pgEnum("stock_notification_status", ["PENDING", "NOTIFIED"]);

// ---------- 1. profiles (was users) ----------
export const profiles = pgTable("profiles", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  username: varchar("username", { length: 50 }).unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  firstName: varchar("first_name", { length: 50 }),
  lastName: varchar("last_name", { length: 50 }),
  phone: varchar("phone", { length: 20 }),
  avatarUrl: text("avatar_url"),
  role: userRole("role").notNull().default("CUSTOMER"),
  isActive: boolean("is_active").notNull().default(true),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  lastLoginAt: ts("last_login_at"),
  createdBy: uuid("created_by").references((): AnyPgColumn => profiles.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ---------- 2. addresses ----------
export const addresses = pgTable(
  "addresses",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 50 }),
    recipientName: varchar("recipient_name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    addressLine1: varchar("address_line1", { length: 255 }).notNull(),
    addressLine2: varchar("address_line2", { length: 255 }),
    city: varchar("city", { length: 100 }).notNull(),
    state: varchar("state", { length: 100 }),
    country: varchar("country", { length: 100 }).notNull().default("Vietnam"),
    postalCode: varchar("postal_code", { length: 20 }),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("idx_addresses_user").on(t.userId)],
);

// ---------- 3. categories ----------
export const categories = pgTable("categories", {
  id: id(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  parentId: ref("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "set null" }),
  isActive: boolean("is_active").notNull().default(true),
  showOnHomepage: boolean("show_on_homepage").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ---------- 4. products ----------
export const products = pgTable(
  "products",
  {
    id: id(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    sku: varchar("sku", { length: 100 }).notNull().unique(),
    description: text("description"),
    materialAndCare: text("material_and_care"),
    sizeGuide: text("size_guide"),
    shortDescription: varchar("short_description", { length: 500 }),
    price: money("price").notNull(),
    salePrice: money("sale_price"),
    costPrice: money("cost_price"),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    minStockLevel: integer("min_stock_level").notNull().default(5),
    /** Legacy single category; new code should use product_category_assignment. */
    categoryId: ref("category_id").references(() => categories.id, { onDelete: "set null" }),
    brand: varchar("brand", { length: 100 }),
    weight: numeric("weight", { precision: 8, scale: 2, mode: "number" }),
    dimensions: varchar("dimensions", { length: 100 }),
    isActive: boolean("is_active").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    isNew: boolean("is_new").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("idx_products_category").on(t.categoryId)],
);

export const productCategoryAssignment = pgTable(
  "product_category_assignment",
  {
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: ref("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })],
);

// ---------- 5. product variants ----------
export const productVariants = pgTable(
  "product_variants",
  {
    id: id(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: varchar("sku", { length: 100 }).notNull().unique(),
    name: varchar("name", { length: 255 }),
    size: varchar("size", { length: 50 }),
    color: varchar("color", { length: 50 }),
    material: varchar("material", { length: 50 }),
    price: money("price"),
    salePrice: money("sale_price"),
    costPrice: money("cost_price"),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("unique_variant").on(t.productId, t.size, t.color, t.material).nullsNotDistinct(),
    check("variant_stock_non_negative", sql`${t.stockQuantity} >= 0`),
  ],
);

// ---------- 6. product images ----------
export const productImages = pgTable(
  "product_images",
  {
    id: id(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("idx_product_images_product").on(t.productId)],
);

// ---------- 7. vouchers ----------
export const vouchers = pgTable("vouchers", {
  id: id(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountType: discountType("discount_type").notNull(),
  discountValue: money("discount_value").notNull(),
  minOrderAmount: money("min_order_amount").notNull().default(0),
  maxDiscountAmount: money("max_discount_amount"),
  startDate: ts("start_date").notNull(),
  endDate: ts("end_date").notNull(),
  usageLimit: integer("usage_limit"),
  usageCount: integer("usage_count").notNull().default(0),
  perUserLimit: integer("per_user_limit").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ---------- 8. orders ----------
export const orders = pgTable(
  "orders",
  {
    id: id(),
    orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id),
    subtotal: money("subtotal").notNull(),
    shippingFee: money("shipping_fee").notNull().default(0),
    discountAmount: money("discount_amount").notNull().default(0),
    totalAmount: money("total_amount").notNull(),
    status: orderStatus("status").notNull().default("PENDING"),
    paymentStatus: paymentStatus("payment_status").notNull().default("PENDING"),
    paymentMethod: paymentMethod("payment_method").notNull().default("COD"),
    shippingAddressText: text("shipping_address_text").notNull(),
    shippingName: varchar("shipping_name", { length: 100 }),
    shippingPhone: varchar("shipping_phone", { length: 20 }),
    note: text("note"),
    cancelReason: text("cancel_reason"),
    /** Set when the order first becomes DELIVERED (return window starts here). */
    deliveredAt: ts("delivered_at"),
    assignedStaffId: uuid("assigned_staff_id").references(() => profiles.id, { onDelete: "set null" }),
    voucherId: ref("voucher_id").references(() => vouchers.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("idx_orders_user").on(t.userId),
    index("idx_orders_status").on(t.status),
    index("idx_orders_created").on(t.createdAt),
  ],
);

export const voucherUsages = pgTable(
  "voucher_usages",
  {
    id: id(),
    voucherId: ref("voucher_id")
      .notNull()
      .references(() => vouchers.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    orderId: ref("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    usedAt: ts("used_at").notNull().defaultNow(),
  },
  (t) => [
    unique("unique_voucher_order").on(t.voucherId, t.orderId),
    index("idx_voucher_usages_user").on(t.voucherId, t.userId),
  ],
);

// ---------- 9. order items ----------
export const orderItems = pgTable(
  "order_items",
  {
    id: id(),
    orderId: ref("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: ref("product_id").references(() => products.id, { onDelete: "set null" }),
    productVariantId: ref("product_variant_id").references(() => productVariants.id, {
      onDelete: "set null",
    }),
    productName: varchar("product_name", { length: 255 }).notNull(),
    productSku: varchar("product_sku", { length: 100 }),
    size: varchar("size", { length: 50 }),
    color: varchar("color", { length: 50 }),
    quantity: integer("quantity").notNull(),
    price: money("price").notNull(),
    totalPrice: money("total_price").notNull(),
    /** Cost price snapshot at order time (for profit reports). */
    costPrice: money("cost_price"),
    createdAt: createdAt(),
  },
  (t) => [index("idx_order_items_order").on(t.orderId)],
);

// ---------- 10. cart items ----------
export const cartItems = pgTable(
  "cart_items",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    productVariantId: ref("product_variant_id").references(() => productVariants.id, {
      onDelete: "cascade",
    }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("unique_cart_line").on(t.userId, t.productId, t.productVariantId).nullsNotDistinct(),
  ],
);

// ---------- 11. reviews ----------
export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    orderId: ref("order_id").references(() => orders.id, { onDelete: "set null" }),
    purchasedSize: varchar("purchased_size", { length: 50 }),
    purchasedColor: varchar("purchased_color", { length: 50 }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    adminReply: text("admin_reply"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    unique("unique_user_product_order").on(t.userId, t.productId, t.orderId),
    check("rating_range", sql`${t.rating} between 1 and 5`),
    index("idx_reviews_product").on(t.productId),
  ],
);

export const reviewImages = pgTable("review_images", {
  id: id(),
  reviewId: ref("review_id")
    .notNull()
    .references(() => reviews.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  createdAt: createdAt(),
});

// ---------- 12. payments ----------
export const payments = pgTable("payments", {
  id: id(),
  orderId: ref("order_id")
    .notNull()
    .unique()
    .references(() => orders.id),
  transactionId: varchar("transaction_id", { length: 255 }),
  paymentMethod: varchar("payment_method", { length: 50 }),
  amount: money("amount").notNull(),
  status: transactionStatus("status").notNull().default("PENDING"),
  paymentTime: ts("payment_time"),
  createdAt: createdAt(),
});

// ---------- 13. notifications ----------
export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    /** e.g. ORDER_NEW, ORDER_STATUS, ORDER_ASSIGN */
    type: varchar("type", { length: 50 }).notNull().default("GENERAL"),
    targetUrl: varchar("target_url", { length: 255 }),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("idx_notifications_user").on(t.userId, t.isRead)],
);

// ---------- 14. return requests ----------
export const returnRequests = pgTable(
  "return_requests",
  {
    id: id(),
    orderId: ref("order_id")
      .notNull()
      .references(() => orders.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id),
    reason: text("reason").notNull(),
    customReason: text("custom_reason"),
    imageUrls: text("image_urls")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    status: returnStatus("status").notNull().default("PENDING"),
    adminNote: text("admin_note"),
    reviewedBy: uuid("reviewed_by").references(() => profiles.id, { onDelete: "set null" }),
    reviewedAt: ts("reviewed_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("idx_return_requests_order").on(t.orderId)],
);

// ---------- 15. suppliers ----------
export const suppliers = pgTable(
  "suppliers",
  {
    id: id(),
    name: varchar("name", { length: 255 }).notNull(),
    code: varchar("code", { length: 50 }).notNull().unique(),
    contactPerson: varchar("contact_person", { length: 100 }),
    email: varchar("email", { length: 100 }),
    phone: varchar("phone", { length: 20 }),
    address: text("address"),
    taxCode: varchar("tax_code", { length: 50 }),
    isActive: boolean("is_active").notNull().default(true),
    notes: text("notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("idx_supplier_active").on(t.isActive)],
);

// ---------- 16. purchase orders ----------
export const purchaseOrders = pgTable(
  "purchase_orders",
  {
    id: id(),
    /** e.g. PN-20260209-001 */
    poNumber: varchar("po_number", { length: 50 }).notNull().unique(),
    supplierId: ref("supplier_id")
      .notNull()
      .references(() => suppliers.id),
    orderDate: date("order_date").notNull(),
    expectedDeliveryDate: date("expected_delivery_date"),
    actualDeliveryDate: date("actual_delivery_date"),
    status: purchaseOrderStatus("status").notNull().default("DRAFT"),
    subtotal: money("subtotal").notNull(),
    taxAmount: money("tax_amount").notNull().default(0),
    shippingFee: money("shipping_fee").notNull().default(0),
    totalAmount: money("total_amount").notNull(),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => profiles.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("idx_po_status").on(t.status),
    index("idx_po_supplier").on(t.supplierId),
    index("idx_po_date").on(t.orderDate),
  ],
);

export const purchaseOrderItems = pgTable(
  "purchase_order_items",
  {
    id: id(),
    purchaseOrderId: ref("purchase_order_id")
      .notNull()
      .references(() => purchaseOrders.id, { onDelete: "cascade" }),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id),
    productVariantId: ref("product_variant_id").references(() => productVariants.id),
    productName: varchar("product_name", { length: 255 }).notNull(),
    sku: varchar("sku", { length: 100 }).notNull(),
    quantity: integer("quantity").notNull(),
    costPrice: money("cost_price").notNull(),
    totalPrice: money("total_price").notNull(),
    actualQuantity: integer("actual_quantity"),
    inspectionNote: text("inspection_note"),
    createdAt: createdAt(),
  },
  (t) => [index("idx_poi_purchase_order").on(t.purchaseOrderId)],
);

// ---------- 17. stock notifications ----------
export const stockNotifications = pgTable(
  "stock_notifications",
  {
    id: id(),
    email: varchar("email", { length: 255 }).notNull(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: ref("variant_id").references(() => productVariants.id, { onDelete: "cascade" }),
    status: stockNotificationStatus("status").notNull().default("PENDING"),
    createdAt: createdAt(),
  },
  (t) => [
    index("idx_sn_product").on(t.productId, t.variantId),
    index("idx_sn_status").on(t.status),
  ],
);

// ---------- 18. inventory audits ----------
export const inventoryAudits = pgTable(
  "inventory_audits",
  {
    id: id(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id),
    variantId: ref("variant_id").references(() => productVariants.id),
    systemQuantity: integer("system_quantity").notNull(),
    actualQuantity: integer("actual_quantity").notNull(),
    discrepancy: integer("discrepancy").notNull(),
    reason: text("reason"),
    status: auditStatus("status").notNull().default("PENDING"),
    staffId: uuid("staff_id").references(() => profiles.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("idx_ia_status").on(t.status)],
);

// ---------- 19. inventory movements ----------
export const inventoryMovements = pgTable(
  "inventory_movements",
  {
    id: id(),
    productId: ref("product_id")
      .notNull()
      .references(() => products.id),
    variantId: ref("variant_id").references(() => productVariants.id),
    movementType: movementType("movement_type").notNull(),
    quantity: integer("quantity").notNull(),
    reason: text("reason"),
    staffId: uuid("staff_id").references(() => profiles.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("idx_im_product").on(t.productId),
    index("idx_im_type").on(t.movementType),
  ],
);

// ---------- 20. system configs ----------
export const systemConfigs = pgTable(
  "system_configs",
  {
    id: id(),
    cfgGroup: varchar("cfg_group", { length: 50 }).notNull(),
    cfgKey: varchar("cfg_key", { length: 100 }).notNull(),
    configValue: text("config_value"),
    /** STRING, NUMBER, BOOLEAN, JSON */
    valueType: varchar("value_type", { length: 20 }).notNull().default("STRING"),
    description: text("description"),
    updatedAt: updatedAt(),
  },
  (t) => [unique("uq_cfg_group_key").on(t.cfgGroup, t.cfgKey)],
);

// =========================================================================
// Relations (for db.query.* with `with: {...}`)
// =========================================================================

export const profilesRelations = relations(profiles, ({ many }) => ({
  addresses: many(addresses),
  orders: many(orders, { relationName: "orderCustomer" }),
  cartItems: many(cartItems),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(profiles, { fields: [addresses.userId], references: [profiles.id] }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "categoryTree",
  }),
  children: many(categories, { relationName: "categoryTree" }),
  productLinks: many(productCategoryAssignment),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  categoryLinks: many(productCategoryAssignment),
  variants: many(productVariants),
  images: many(productImages),
  reviews: many(reviews),
}));

export const productCategoryAssignmentRelations = relations(productCategoryAssignment, ({ one }) => ({
  product: one(products, {
    fields: [productCategoryAssignment.productId],
    references: [products.id],
  }),
  category: one(categories, {
    fields: [productCategoryAssignment.categoryId],
    references: [categories.id],
  }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(profiles, {
    fields: [orders.userId],
    references: [profiles.id],
    relationName: "orderCustomer",
  }),
  assignedStaff: one(profiles, { fields: [orders.assignedStaffId], references: [profiles.id] }),
  voucher: one(vouchers, { fields: [orders.voucherId], references: [vouchers.id] }),
  items: many(orderItems),
  payment: one(payments, { fields: [orders.id], references: [payments.orderId] }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
  variant: one(productVariants, {
    fields: [orderItems.productVariantId],
    references: [productVariants.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(profiles, { fields: [cartItems.userId], references: [profiles.id] }),
  product: one(products, { fields: [cartItems.productId], references: [products.id] }),
  variant: one(productVariants, {
    fields: [cartItems.productVariantId],
    references: [productVariants.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  product: one(products, { fields: [reviews.productId], references: [products.id] }),
  user: one(profiles, { fields: [reviews.userId], references: [profiles.id] }),
  images: many(reviewImages),
}));

export const reviewImagesRelations = relations(reviewImages, ({ one }) => ({
  review: one(reviews, { fields: [reviewImages.reviewId], references: [reviews.id] }),
}));
