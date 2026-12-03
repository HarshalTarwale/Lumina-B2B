import { apiJson } from "@/lib/api-client";
import type { CartLineMeta } from "@/lib/cart-storage";

type LiveVariant = { id: string; size: string; price: string; stock: number };
type LiveProduct = { id: string; name: string; variants: LiveVariant[] };
export type LiveCatalog = Map<string, { product: LiveProduct; variant: LiveVariant }>;

export type ReconciledCart = {
  lines: CartLineMeta[];
  /** Current stock per variant, for capping quantity inputs */
  stockByVariant: Record<string, number>;
  /** Human-readable summary of what changed, or null when nothing did */
  notice: string | null;
};

/** The client's live catalog (their prices, current stock), keyed by variant id. */
export async function fetchLiveCatalog(): Promise<LiveCatalog> {
  const res = await apiJson<{ data: LiveProduct[] }>("/api/products?page=1&limit=500");
  const live: LiveCatalog = new Map();
  for (const p of res.data) for (const v of p.variants) live.set(v.id, { product: p, variant: v });
  return live;
}

/**
 * The cart lives in the browser, so its prices and quantities can go stale (an admin changes a price
 * or the client's discount, stock sells out, a product is hidden or deactivated). This brings the
 * cart in line with what the server will actually charge. Pure: apply it to the lines currently on
 * screen, so edits made while the catalog was loading are kept.
 */
export function reconcileCart(lines: CartLineMeta[], live: LiveCatalog): ReconciledCart {
  const out: CartLineMeta[] = [];
  const stockByVariant: Record<string, number> = {};
  let removed = 0;
  let reduced = 0;
  let repriced = 0;

  for (const line of lines) {
    const hit = live.get(line.variantId);
    if (!hit || hit.variant.stock <= 0) {
      removed++;
      continue;
    }
    stockByVariant[line.variantId] = hit.variant.stock;
    const quantity = Math.min(line.quantity, hit.variant.stock);
    if (quantity < line.quantity) reduced++;
    if (hit.variant.price !== line.price) repriced++;
    out.push({
      productId: hit.product.id,
      variantId: hit.variant.id,
      quantity,
      productName: hit.product.name,
      size: hit.variant.size,
      price: hit.variant.price,
    });
  }

  const parts: string[] = [];
  if (repriced) parts.push(`${repriced} price${repriced === 1 ? " has" : "s have"} been updated to your current trade price`);
  if (reduced) parts.push(`${reduced} quantit${reduced === 1 ? "y was" : "ies were"} reduced to the stock available`);
  if (removed) parts.push(`${removed} item${removed === 1 ? " is" : "s are"} no longer available and ${removed === 1 ? "was" : "were"} removed`);
  return {
    lines: out,
    stockByVariant,
    notice: parts.length ? `Your cart was updated: ${parts.join("; ")}.` : null,
  };
}
