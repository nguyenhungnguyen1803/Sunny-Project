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

export function shippingFeeFor(subtotal: number, cfg: ShippingConfig): number {
  return cfg.freeShippingEnabled && subtotal >= cfg.freeThreshold ? 0 : cfg.defaultFee;
}
