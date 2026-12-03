import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type ClientPricingInput = {
  /** undefined = leave unchanged; null or 0 = no discount */
  discount?: number | null;
  /** undefined = leave unchanged; [] = remove all custom prices */
  overrides?: { variantId: string; price: number }[];
  /** undefined = leave unchanged; [] = show every product */
  blockedProductIds?: string[];
};

/**
 * Saves a client's pricing in one transaction, so a failure never leaves it half-updated.
 * Custom prices and hidden products that point at variants/products that no longer exist are
 * dropped (e.g. a product deleted while the admin had the screen open), and duplicates are merged.
 */
export async function applyClientPricing(userId: string, input: ClientPricingInput) {
  const overrides = input.overrides ? [...new Map(input.overrides.map((o) => [o.variantId, o.price])).entries()] : undefined;
  const blocked = input.blockedProductIds ? [...new Set(input.blockedProductIds)] : undefined;

  const [knownVariants, knownProducts] = await Promise.all([
    overrides?.length
      ? prisma.productVariant.findMany({ where: { id: { in: overrides.map(([id]) => id) } }, select: { id: true } })
      : [],
    blocked?.length ? prisma.product.findMany({ where: { id: { in: blocked } }, select: { id: true } }) : [],
  ]);
  const variantIds = new Set(knownVariants.map((v) => v.id));
  const productIds = new Set(knownProducts.map((p) => p.id));

  const ops: Prisma.PrismaPromise<unknown>[] = [];
  if (input.discount !== undefined) {
    ops.push(
      prisma.user.update({
        where: { id: userId },
        data: { pricingDiscount: input.discount && input.discount > 0 ? new Prisma.Decimal(input.discount) : null },
      })
    );
  }
  if (overrides) {
    ops.push(prisma.clientPriceOverride.deleteMany({ where: { userId } }));
    const rows = overrides.filter(([id]) => variantIds.has(id));
    if (rows.length) {
      ops.push(
        prisma.clientPriceOverride.createMany({
          data: rows.map(([variantId, price]) => ({ userId, variantId, price: new Prisma.Decimal(price) })),
        })
      );
    }
  }
  if (blocked) {
    ops.push(prisma.clientProductBlock.deleteMany({ where: { userId } }));
    const rows = blocked.filter((id) => productIds.has(id));
    if (rows.length) {
      ops.push(prisma.clientProductBlock.createMany({ data: rows.map((productId) => ({ userId, productId })) }));
    }
  }
  if (ops.length) await prisma.$transaction(ops);
}
