/**
 * Email notifications for trade clients and the admin team.
 *
 * Every function here is safe to fire after a response has been sent (see `notifyInBackground`):
 * it loads what it needs from the database and never throws — failures are logged, so an email
 * problem can never break an order, an approval or a status change.
 */
import { after } from "next/server";
import { prisma } from "@/lib/db";
import {
  portalBaseUrl,
  sendAdminNewApplicationEmail,
  sendAdminNewOrderEmail,
  sendOrderConfirmationEmail,
  sendOrderCreditNoteEmail,
  sendOrderStatusEmail,
  sendPaymentReceivedEmail,
  sendProductCreditNoteEmail,
  sendApplicationRejectedEmail,
  type EmailOrder,
} from "@/lib/email";

/** Runs `task` after the HTTP response is sent (kept alive on serverless hosts), logging any error. */
export function notifyInBackground(label: string, task: () => Promise<unknown>) {
  after(async () => {
    try {
      await task();
    } catch (err) {
      console.error(`[notify] ${label} failed:`, err);
    }
  });
}

async function loadEmailOrder(orderId: string): Promise<EmailOrder | null> {
  const o = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, user: { select: { email: true } } },
  });
  if (!o) return null;
  const recipients = Array.from(
    new Set([o.customerEmail, o.user?.email].filter((e): e is string => Boolean(e)).map((e) => e.trim().toLowerCase()))
  );
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerReference: o.customerReference,
    customerName: o.customerName,
    customerBusinessName: o.customerBusinessName,
    customerEmail: o.customerEmail,
    recipients,
    customerPhone: o.customerPhone,
    customerCity: o.customerCity,
    customerNotes: o.customerNotes,
    totalAmount: o.totalAmount.toFixed(2),
    createdAt: o.createdAt,
    items: o.items.map((i) => ({
      productName: i.productName,
      sizeSnapshot: i.sizeSnapshot,
      quantity: i.quantity,
      price: i.price.toFixed(2),
      total: i.total.toFixed(2),
    })),
  };
}

/** New order: confirmation to the client; alert to the admin team when the client placed it themselves. */
export async function notifyOrderPlaced(orderId: string, opts: { placedByAdmin: boolean; origin?: string }) {
  const order = await loadEmailOrder(orderId);
  if (!order) return;
  const base = portalBaseUrl(opts.origin);
  const results = await Promise.allSettled([
    sendOrderConfirmationEmail(order, { orderUrl: `${base}/orders/${order.id}`, placedByAdmin: opts.placedByAdmin }),
    opts.placedByAdmin ? Promise.resolve() : sendAdminNewOrderEmail(order, `${base}/admin/orders/${order.id}`),
  ]);
  for (const r of results) if (r.status === "rejected") console.error("[notify] order placed:", r.reason);
}

/** Shipped / delivered updates to the client. CREATED (e.g. an admin undoing a change) sends nothing. */
export async function notifyOrderStatusChanged(orderId: string, status: string, origin?: string) {
  if (status !== "SHIPPED" && status !== "DELIVERED") return;
  const order = await loadEmailOrder(orderId);
  if (!order) return;
  await sendOrderStatusEmail(order, status, `${portalBaseUrl(origin)}/orders/${order.id}`);
}

export async function notifyPaymentReceived(orderId: string, origin?: string) {
  const order = await loadEmailOrder(orderId);
  if (!order) return;
  await sendPaymentReceivedEmail(order, `${portalBaseUrl(origin)}/orders/${order.id}`);
}

export async function notifyOrderCredited(orderId: string, origin?: string) {
  const [order, note] = await Promise.all([
    loadEmailOrder(orderId),
    prisma.orderCreditNote.findUnique({ where: { orderId } }),
  ]);
  if (!order || !note) return;
  await sendOrderCreditNoteEmail(
    order,
    { creditNoteNumber: note.creditNoteNumber, amount: note.amount.toFixed(2), reason: note.reason },
    `${portalBaseUrl(origin)}/orders/${order.id}`
  );
}

export async function notifyProductCredited(creditNoteId: string) {
  const note = await prisma.productCreditNote.findUnique({
    where: { id: creditNoteId },
    include: {
      user: { select: { name: true, email: true } },
      product: { select: { name: true } },
      variant: { select: { size: true } },
    },
  });
  if (!note) return;
  await sendProductCreditNoteEmail(note.user.email, note.user.name, {
    creditNoteNumber: note.creditNoteNumber,
    productName: note.product.name,
    size: note.variant.size,
    quantity: note.quantity,
    reason: note.reason,
  });
}

export async function notifyNewApplication(userId: string, origin?: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, businessName: true, phone: true, city: true },
  });
  if (!user) return;
  await sendAdminNewApplicationEmail(user, `${portalBaseUrl(origin)}/admin/clients`);
}

export async function notifyApplicationRejected(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
  if (!user) return;
  await sendApplicationRejectedEmail(user.email, user.name);
}
