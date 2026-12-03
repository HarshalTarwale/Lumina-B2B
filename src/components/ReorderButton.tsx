"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiJson } from "@/lib/api-client";
import { readCartPayload, writeCartPayload, type CartLineMeta } from "@/lib/cart-storage";

type Line = { productId: string; variantId: string; quantity: number };
type Variant = { id: string; size: string; price: string; stock: number };
type Product = { id: string; name: string; variants: Variant[] };

/**
 * "Order again": copies a past order's lines into the cart at the client's current prices,
 * capped at available stock, then opens the cart. Lines already in the cart are merged.
 */
export function ReorderButton({ lines, className = "btn-secondary" }: { lines: Line[]; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reorder() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiJson<{ data: Product[] }>("/api/products?page=1&limit=500");
      const byVariant = new Map<string, { product: Product; variant: Variant }>();
      for (const p of res.data) for (const v of p.variants) byVariant.set(v.id, { product: p, variant: v });

      const cart = new Map<string, CartLineMeta>((readCartPayload()?.items ?? []).map((l) => [l.variantId, l]));
      let added = 0;
      let reduced = 0;
      let unavailable = 0;
      for (const line of lines) {
        const hit = byVariant.get(line.variantId);
        if (!hit || hit.variant.stock <= 0) {
          unavailable++;
          continue;
        }
        const existing = cart.get(line.variantId)?.quantity ?? 0;
        const wanted = existing + line.quantity;
        const qty = Math.min(wanted, hit.variant.stock);
        if (qty < wanted) reduced++;
        cart.set(line.variantId, {
          productId: hit.product.id,
          variantId: hit.variant.id,
          quantity: qty,
          productName: hit.product.name,
          size: hit.variant.size,
          price: hit.variant.price,
        });
        added++;
      }

      if (added === 0) {
        setError("None of these items are currently available.");
        return;
      }
      writeCartPayload({ items: Array.from(cart.values()) });
      const qs = new URLSearchParams({ reordered: String(added) });
      if (reduced) qs.set("reduced", String(reduced));
      if (unavailable) qs.set("unavailable", String(unavailable));
      router.push(`/cart?${qs.toString()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reorder");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={reorder} disabled={busy || lines.length === 0} className={className}>
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {busy ? "Adding…" : "Order again"}
      </button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
