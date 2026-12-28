/* Server-side pricing of the bag. Never trusts prices, cuts, cloths or
   sizes sent by the browser: anything unknown rejects the order. */
import { computePrice, silById, type Currency } from './catalog';
import type { FabricRecord } from './fabrics';
import type { OrderLineItem } from './orders';
import { FIT, FIT_RANGE, LININGS, PLACES, STANDARD } from './terms';

export interface BodyItem {
  silhouette?: string;
  fabric?: string;
  size?: number;
  lining?: string | null;
  measurements?: Record<string, number> | null;
}

export function priceItems(items: BodyItem[], currency: Currency, fabrics: FabricRecord[]): OrderLineItem[] | null {
  const out: OrderLineItem[] = [];
  for (const it of items) {
    const sil = silById(String(it.silhouette || ''));
    const fab = fabrics.find((f) => f.id === it.fabric && f.stock > 0);
    const std = STANDARD[Number(it.size)];
    if (!sil || !fab || !std) return null;
    const fit: Record<string, number> = {};
    for (const { key } of FIT) {
      const v = Number(it.measurements?.[key] ?? std[key]);
      if (!Number.isFinite(v) || Math.abs(v - std[key]) > FIT_RANGE) return null;
      fit[key] = v;
    }
    out.push({
      silhouette: sil.id,
      fabric: fab.id,
      fabricName: fab.name,
      size: Number(it.size),
      lining: LININGS.find((l) => l.id === it.lining)?.id || LININGS[0].id,
      fit,
      price: computePrice({ silhouette: sil.id, fabric: fab.id, currency, fabrics }).total,
    });
  }
  return out;
}

export const canShipTo = (region?: string) => PLACES.some((p) => p.id === region);
