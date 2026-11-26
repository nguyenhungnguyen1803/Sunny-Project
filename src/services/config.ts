import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { systemConfigs } from "@/db/schema";

/** Ported from SystemConfigService.getConfigValue. */
export async function getConfigValue(group: string, key: string, fallback: string): Promise<string> {
  const [row] = await db
    .select({ value: systemConfigs.configValue })
    .from(systemConfigs)
    .where(and(eq(systemConfigs.cfgGroup, group), eq(systemConfigs.cfgKey, key)))
    .limit(1);
  return row?.value ?? fallback;
}

export type ShippingConfig = { freeShippingEnabled: boolean; defaultFee: number; freeThreshold: number };

export async function getShippingConfig(): Promise<ShippingConfig> {
  const [enabled, fee, threshold] = await Promise.all([
    getConfigValue("shipping", "freeShippingEnabled", "true"),
    getConfigValue("shipping", "defaultFee", "30000"),
    getConfigValue("shipping", "freeThreshold", "500000"),
  ]);
  return {
    freeShippingEnabled: enabled.toLowerCase() === "true",
    defaultFee: Number(fee) || 0,
    freeThreshold: Number(threshold) || 0,
  };
}

export type StoreConfig = {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  zalo: string;
  facebook: string;
  instagram: string;
  heroEyebrow: string;
  announcement: string[];
};

/** Texts and contact links for the storefront (header, footer, home). One query. */
export async function getStoreConfig(): Promise<StoreConfig> {
  const rows = await db
    .select({ key: systemConfigs.cfgKey, value: systemConfigs.configValue })
    .from(systemConfigs)
    .where(eq(systemConfigs.cfgGroup, "store"));
  const get = (k: string, fallback = "") => rows.find((r) => r.key === k)?.value ?? fallback;
  return {
    name: get("name", "SEAME"),
    tagline: get("tagline", "Quần áo nữ xinh xắn, giá dễ thương"),
    phone: get("phone"),
    email: get("email"),
    address: get("address"),
    zalo: get("zalo"),
    facebook: get("facebook"),
    instagram: get("instagram"),
    heroEyebrow: get("heroEyebrow", "Bộ sưu tập mới"),
    announcement: get("announcement")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

export type PaymentConfig ={ bankId: string; accountNo: string; accountName: string };

export async function getPaymentConfig(): Promise<PaymentConfig> {
  const [bankId, accountNo, accountName] = await Promise.all([
    getConfigValue("payment", "bankId", ""),
    getConfigValue("payment", "accountNo", ""),
    getConfigValue("payment", "accountName", ""),
  ]);
  return { bankId, accountNo, accountName };
}

/** VietQR quick-link image (works with every Vietnamese banking app). */
export function vietQrUrl(cfg: PaymentConfig, amount: number, content: string) {
  if (!cfg.bankId || !cfg.accountNo) return null;
  const q = new URLSearchParams({ amount: String(Math.round(amount)), addInfo: content, accountName: cfg.accountName });
  return `https://img.vietqr.io/image/${encodeURIComponent(cfg.bankId)}-${encodeURIComponent(cfg.accountNo)}-compact2.png?${q}`;
}

/** All configs as { group: { key: value } } for the settings page. */
export async function getAllConfigs() {
  const rows = await db.select().from(systemConfigs).orderBy(systemConfigs.cfgGroup, systemConfigs.id);
  return rows;
}

export async function setConfigValues(values: { group: string; key: string; value: string }[]) {
  await db.transaction(async (tx) => {
    for (const v of values) {
      await tx
        .update(systemConfigs)
        .set({ configValue: v.value })
        .where(and(eq(systemConfigs.cfgGroup, v.group), eq(systemConfigs.cfgKey, v.key)));
    }
  });
}

export function shippingFeeFor(subtotal: number, cfg: ShippingConfig): number {
  return cfg.freeShippingEnabled && subtotal >= cfg.freeThreshold ? 0 : cfg.defaultFee;
}
