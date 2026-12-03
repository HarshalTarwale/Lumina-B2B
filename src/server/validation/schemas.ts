import { z } from "zod";
import { OrderStatus, PaymentStatus, StockAdjustmentReason, StockAdjustmentType, VariantUnit } from "@prisma/client";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.string().email()),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(200),
  businessName: z.string().trim().min(1).max(200),
  email: z.string().email(),
  phone: z.string().trim().min(6).max(40),
  city: z.string().trim().min(1).max(120),
  postcode: z.string().trim().min(1).max(20),
  deliveryAddress: z.string().trim().min(1).max(8000),
  password: z.string().min(8).max(128),
});

export const variantUnitSchema = z.enum([VariantUnit.PIECE, VariantUnit.METER, VariantUnit.BOX, VariantUnit.ROLL]);

export const productVariantInputSchema = z.object({
  size: z.string().min(1).max(200),
  price: z.coerce.number().positive().max(1_000_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000_000),
  unit: variantUnitSchema,
  unitDetail: z.string().trim().max(200).optional().default(""),
  purchaseCost: z.coerce.number().min(0).max(1_000_000_000).optional().default(0),
  purchaseNote: z.string().trim().max(1_000).optional().default(""),
});

export const productCreateBaseSchema = z.object({
  code: z.string().trim().min(1).max(100),
  name: z.string().min(1).max(300),
  categoryId: z.string().min(1),
  hasVariants: z.coerce.boolean(),
  isActive: z.coerce.boolean().optional().default(true),
  variants: z.array(productVariantInputSchema).max(200).optional(),
  price: z.coerce.number().positive().max(1_000_000_000).optional(),
  stock: z.coerce.number().int().min(0).max(1_000_000_000).optional(),
});

export const productUpdateSchema = z.object({
  code: z.string().trim().min(1).max(100).optional(),
  name: z.string().min(1).max(300).optional(),
  categoryId: z.string().min(1).optional(),
  hasVariants: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
});

export const productVariantWriteSchema = z.object({
  size: z.string().min(1).max(200),
  price: z.coerce.number().positive().max(1_000_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000_000),
  unit: variantUnitSchema,
  unitDetail: z.string().trim().max(200).optional(),
});

export const productVariantPatchSchema = productVariantWriteSchema.partial();

export const variantRestockSchema = z.object({
  quantity: z.coerce.number().int().positive().max(1_000_000),
  costPerUnit: z.coerce.number().min(0).max(1_000_000_000),
  purchasedAt: z.coerce.date().optional(),
  note: z.string().trim().max(1_000).optional(),
});

export const variantStockAdjustmentSchema = z.object({
  type: z.enum([StockAdjustmentType.INCREASE, StockAdjustmentType.DECREASE]),
  quantity: z.coerce.number().int().positive().max(1_000_000),
  reason: z.enum([
    StockAdjustmentReason.MISSING,
    StockAdjustmentReason.FOUND,
    StockAdjustmentReason.MISPLACED,
    StockAdjustmentReason.COUNTING_ERROR,
    StockAdjustmentReason.OTHER,
  ]),
  note: z.string().trim().max(1_000).optional(),
});

export const creditNoteSchema = z.object({
  reason: z.string().trim().max(1_000).optional(),
});

export const productCreditNoteSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().positive().max(1_000_000),
  reason: z.string().trim().max(1_000).optional(),
});

export const orderItemInputSchema = z.object({
  productId: z.preprocess(
    (v) => (v == null ? "" : String(v).trim()),
    z.string().min(1)
  ),
  variantId: z.preprocess(
    (v) => {
      if (v == null) return undefined;
      const s = String(v).trim();
      return s.length > 0 ? s : undefined;
    },
    z.string().min(1).optional()
  ),
  quantity: z.preprocess(
    (q) => {
      if (q == null) return Number.NaN;
      if (typeof q === "number") return q;
      if (typeof q === "string") return Number.parseInt(q.trim(), 10);
      return Number(q);
    },
    z.number().int().positive().max(1_000_000)
  ),
  price: z.coerce.number().min(0).max(1_000_000_000).optional(),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1).max(100),
  customer: z.object({
    name: z.string().trim().min(1).max(200),
    businessName: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(6).max(40),
    city: z.string().trim().min(1).max(120),
    notes: z.string().trim().max(2000, "Order notes can be at most 2000 characters").optional().default(""),
    customerReference: z.string().trim().max(100).optional(),
  }),
});

export const orderStatusSchema = z.object({
  status: z.enum([OrderStatus.CREATED, OrderStatus.SHIPPED, OrderStatus.DELIVERED]),
});

export const orderPaymentStatusSchema = z.object({
  paymentStatus: z.enum([PaymentStatus.UNPAID, PaymentStatus.PAID]),
});

export const profilePatchSchema = z.object({
  businessName: z.string().trim().max(200).optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  city: z.string().trim().max(120).optional().nullable(),
  postcode: z.string().trim().max(20).optional().nullable(),
  invoiceAddress: z.string().trim().max(8000).optional().nullable(),
  deliveryAddress: z.string().trim().max(8000).optional().nullable(),
});

/** Client pricing set by an admin (approve + pricing screens). */
export const clientPricingSchema = z.object({
  discount: z
    .number({ message: "Discount must be a number" })
    .min(0, "Discount can't be negative")
    .max(100, "Discount can't be more than 100%")
    .nullable()
    .optional(),
  overrides: z
    .array(
      z.object({
        variantId: z.string().min(1),
        price: z.number({ message: "Custom price must be a number" }).positive("Custom price must be more than $0").max(1_000_000_000),
      })
    )
    .max(10_000)
    .optional(),
  blockedProductIds: z.array(z.string().min(1)).max(10_000).optional(),
  notifyClient: z.boolean().optional(),
});

export const adminCreateOrderSchema = createOrderSchema.extend({
  userId: z.string().min(1),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(20),
});

export function resolveProductCreateVariants(
  data: z.infer<typeof productCreateBaseSchema>
): z.infer<typeof productVariantInputSchema>[] {
  const variants = data.variants;
  if (variants && variants.length > 0) return variants;
  if (!data.hasVariants && data.price != null && data.stock != null) {
    return [{ size: "Standard", price: data.price, stock: data.stock, unit: VariantUnit.PIECE, unitDetail: "", purchaseCost: 0, purchaseNote: "Opening stock" }];
  }
  return [];
}

export const saveOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1).max(100),
  customer: z.object({
    name: z.string().trim().max(200).optional(),
    businessName: z.string().trim().max(200).optional(),
    email: z.string().trim().max(320).optional(),
    phone: z.string().trim().max(40).optional(),
    city: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(2000).optional(),
    customerReference: z.string().trim().max(100).optional(),
  }),
});

export const adminOrderDraftSchema = z.object({
  id: z.string().min(1).optional(),
  clientId: z.string().min(1),
  items: z
    .array(orderItemInputSchema.and(z.object({ variantId: z.string().min(1) })))
    .min(1)
    .max(100),
  customer: saveOrderSchema.shape.customer,
});
