import { Resend } from "resend";
import { SITE_BRAND, COMPANY_LETTERHEAD, SUPPORT_EMAIL } from "@/lib/site";

/* -------------------------------------------------------------------------------------------------
 * Transport
 * ---------------------------------------------------------------------------------------------- */

let resendClient: Resend | null = null;

/** Sender address; its domain must be verified in Resend. */
const FROM = process.env.EMAIL_FROM ?? `${SITE_BRAND} <noreply@luminablackoutblinds.com>`;
/** Where client replies go (e.g. a shared trade inbox). */
const REPLY_TO = process.env.EMAIL_REPLY_TO ?? SUPPORT_EMAIL;

export type EmailPayload = { to: string | string[]; subject: string; html: string };

/**
 * Sends an email through Resend. When RESEND_API_KEY is not set (local development) the email is
 * logged to the server console instead, so every flow still works end to end without an email account.
 */
async function sendEmail({ to, subject, html }: EmailPayload): Promise<void> {
  const recipients = (Array.isArray(to) ? to : [to]).map((r) => r.trim()).filter(Boolean);
  if (recipients.length === 0) return;

  if (!process.env.RESEND_API_KEY) {
    const firstLink = html.match(/href="(https?:[^"]+)"/)?.[1];
    console.info(
      `[email:dev] RESEND_API_KEY not set — not sent.\n  to: ${recipients.join(", ")}\n  subject: ${subject}${
        firstLink ? `\n  link: ${firstLink}` : ""
      }`
    );
    return;
  }

  resendClient ??= new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resendClient.emails.send({
    from: FROM,
    to: recipients,
    replyTo: REPLY_TO,
    subject,
    html,
  });
  if (error) {
    console.error(`[email] Failed to send "${subject}":`, JSON.stringify(error));
    throw new Error(error.message ?? "Failed to send email");
  }
  console.log(`[email] Sent "${subject}" →`, recipients.join(", "), data?.id);
}

/** Admin inbox(es) for operational alerts: ADMIN_NOTIFICATION_EMAIL (comma separated) or ADMIN_EMAIL. */
export function adminNotificationRecipients(): string[] {
  const raw = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || "";
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Public URL of the portal, used to build links in emails.
 * NEXT_PUBLIC_ values are fixed when the site is built: after setting or changing it in Vercel,
 * redeploy. When it is not set, the URL the request came in on is used instead.
 */
export function portalBaseUrl(fallback?: string): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  return (configured || fallback || "http://localhost:3000").replace(/\/$/, "");
}

/* -------------------------------------------------------------------------------------------------
 * Layout
 * ---------------------------------------------------------------------------------------------- */

const C = {
  ink: "#131720",
  text: "#384152",
  muted: "#657186",
  faint: "#9aa3af",
  rule: "#eaedf0",
  border: "#dbe0e6",
  bg: "#f4f5f7",
  accent: "#4051b5",
};

function escapeHtml(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function p(html: string, opts: { muted?: boolean; last?: boolean } = {}) {
  return `<p style="margin:0 0 ${opts.last ? 0 : 18}px;font-size:${opts.muted ? 13 : 14}px;line-height:1.65;color:${
    opts.muted ? C.muted : C.text
  }">${html}</p>`;
}

function renderEmailLayout(opts: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  cta?: { label: string; url: string };
  footnote?: string;
}): string {
  const { preheader, heading, bodyHtml, cta, footnote } = opts;
  return `
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
    <div style="background:${C.bg};padding:40px 16px;font-family:Manrope,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto">
        <tr>
          <td style="background:${C.ink};border-radius:14px 14px 0 0;padding:22px 32px">
            <span style="font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-size:22px;font-weight:400;letter-spacing:-0.01em;color:#ffffff">Lumina</span>
            <span style="margin-left:8px;border:1px solid rgba(255,255,255,0.3);border-radius:4px;padding:2px 6px;font-size:9px;font-weight:700;letter-spacing:0.2em;color:#aab2c0;vertical-align:middle">TRADE</span>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;border:1px solid ${C.border};border-top:0;border-radius:0 0 14px 14px;padding:36px 32px">
            <h1 style="margin:0 0 16px;font-family:Lora,Georgia,serif;font-size:22px;line-height:1.3;font-weight:500;color:${C.ink}">${heading}</h1>
            ${bodyHtml}
            ${
              cta
                ? `<a href="${cta.url}"
                     style="display:inline-block;margin-top:8px;background:${C.ink};color:#ffffff;text-decoration:none;
                            padding:13px 26px;border-radius:8px;font-size:14px;font-weight:600">
                     ${cta.label}
                   </a>`
                : ""
            }
            ${footnote ? `<p style="margin:22px 0 0;font-size:11px;line-height:1.6;color:${C.faint}">${footnote}</p>` : ""}
          </td>
        </tr>
        <tr>
          <td style="padding:24px 8px 0;color:${C.muted};font-size:12px;line-height:1.6">
            ${COMPANY_LETTERHEAD.name}${COMPANY_LETTERHEAD.addressLines.length ? " · " + COMPANY_LETTERHEAD.addressLines.join(", ") : ""}<br />
            Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:${C.muted}">${SUPPORT_EMAIL}</a>.
          </td>
        </tr>
      </table>
    </div>
  `;
}

/* -------------------------------------------------------------------------------------------------
 * Order summary block (shared by order emails)
 * ---------------------------------------------------------------------------------------------- */

export type EmailOrder = {
  id: string;
  orderNumber: string;
  customerReference: string | null;
  customerName: string;
  customerBusinessName: string;
  customerEmail: string;
  /** Client recipients: the checkout email plus the account email when they differ. */
  recipients: string[];
  customerPhone: string;
  customerCity: string;
  customerNotes: string | null;
  totalAmount: string;
  createdAt: Date;
  items: { productName: string; sizeSnapshot: string | null; quantity: number; price: string; total: string }[];
};

function money(v: string | number): string {
  return `$${Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function orderMetaTable(order: EmailOrder): string {
  const rows: [string, string][] = [
    ["Order number", order.orderNumber],
    ...(order.customerReference ? ([["Your reference", order.customerReference]] as [string, string][]) : []),
    ["Placed", order.createdAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })],
    ["Business", order.customerBusinessName],
  ];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;background:${C.bg};border-radius:10px">
    ${rows
      .map(
        ([k, v]) => `<tr>
          <td style="padding:9px 14px;font-size:12px;color:${C.muted};width:40%">${escapeHtml(k)}</td>
          <td style="padding:9px 14px;font-size:13px;font-weight:600;color:${C.ink}">${escapeHtml(v)}</td>
        </tr>`
      )
      .join("")}
  </table>`;
}

function orderItemsTable(order: EmailOrder): string {
  const cell = `padding:10px 0;border-bottom:1px solid ${C.rule};font-size:13px;vertical-align:top;`;
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="${cell}color:${C.ink}">${escapeHtml(i.productName)}${
          i.sizeSnapshot ? `<br /><span style="font-size:12px;color:${C.muted}">${escapeHtml(i.sizeSnapshot)}</span>` : ""
        }</td>
        <td style="${cell}color:${C.text};text-align:center;white-space:nowrap">× ${i.quantity}</td>
        <td style="${cell}color:${C.text};text-align:right;white-space:nowrap">${money(i.price)}</td>
        <td style="${cell}color:${C.ink};font-weight:600;text-align:right;white-space:nowrap">${money(i.total)}</td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px">
    <tr>
      <td style="padding:0 0 8px;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.muted}">Product</td>
      <td style="padding:0 0 8px;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.muted};text-align:center">Qty</td>
      <td style="padding:0 0 8px;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.muted};text-align:right">Price</td>
      <td style="padding:0 0 8px;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${C.muted};text-align:right">Total</td>
    </tr>
    ${rows}
    <tr>
      <td colspan="3" style="padding:14px 0 0;font-size:13px;font-weight:700;color:${C.ink}">Order total</td>
      <td style="padding:14px 0 0;font-size:16px;font-weight:700;color:${C.ink};text-align:right;white-space:nowrap">${money(order.totalAmount)}</td>
    </tr>
  </table>`;
}

/* -------------------------------------------------------------------------------------------------
 * Account emails
 * ---------------------------------------------------------------------------------------------- */

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  await sendEmail({
    to,
    subject: `Reset your password — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `Reset the password for your ${SITE_BRAND} account.`,
      heading: "Reset your password",
      bodyHtml: p(
        `We received a request to reset the password for your ${SITE_BRAND} account. Click the button below to choose a new password. For your security, this link expires in <strong>1 hour</strong>.`
      ),
      cta: { label: "Reset password", url: resetUrl },
      footnote: `If you didn't ask for this, you can ignore this email. If the button doesn't work, paste this link into your browser: ${resetUrl}`,
    }),
  });
}

export async function sendApplicationReceivedEmail(to: string, name: string) {
  await sendEmail({
    to,
    subject: `We've received your trade application — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `Your ${SITE_BRAND} trade account application has been received.`,
      heading: `Hi ${escapeHtml(name)}, we've received your application`,
      bodyHtml:
        p(
          `Thanks for applying for a trade account with ${SITE_BRAND}. Our trade team is reviewing your application and will set up your account pricing before your first sign-in.`
        ) +
        p("We'll email you as soon as a decision has been made — usually within one business day. There's nothing else you need to do right now.", {
          muted: true,
          last: true,
        }),
    }),
  });
}

export async function sendAccountApprovedEmail(to: string, name: string, loginUrl: string) {
  await sendEmail({
    to,
    subject: `Your trade account is approved — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `Your ${SITE_BRAND} trade account has been approved.`,
      heading: `Welcome aboard, ${escapeHtml(name)}`,
      bodyHtml:
        p(`Good news — your trade account with ${SITE_BRAND} is approved. Your account pricing is already applied, so you can sign in and order straight away.`) +
        `<ul style="margin:0 0 22px;padding-left:18px;font-size:14px;line-height:1.8;color:${C.text}">
           <li>Browse the catalog at your trade prices</li>
           <li>Save orders to finish later and reorder past orders in one click</li>
           <li>Download a PDF invoice for every order and track its delivery</li>
         </ul>`,
      cta: { label: "Sign in to Lumina Trade", url: loginUrl },
    }),
  });
}

export async function sendApplicationRejectedEmail(to: string, name: string) {
  await sendEmail({
    to,
    subject: `Your trade application — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `An update on your ${SITE_BRAND} trade application.`,
      heading: `Hi ${escapeHtml(name)}, an update on your application`,
      bodyHtml:
        p(`Thank you for your interest in a ${SITE_BRAND} trade account. Unfortunately we're unable to approve your application at this time.`) +
        p(
          `If you think this is a mistake or your circumstances have changed, reply to this email and our trade team will be happy to take another look.`,
          { muted: true, last: true }
        ),
    }),
  });
}

export type PriceChange = {
  label: string;
  /** null = standard price / no discount */
  from: string | null;
  to: string | null;
};

export async function sendPricingUpdatedEmail(to: string, name: string, changes: PriceChange[]) {
  const cell = `padding:10px 0;border-bottom:1px solid ${C.rule};font-size:14px;`;
  const rows = changes.map((c) => {
    const from = c.from ?? "Standard price";
    const toV = c.to ?? "Standard price";
    return `<tr><td style="${cell}color:${C.text}">${escapeHtml(c.label)}</td>
           <td style="${cell}color:${C.muted};text-align:right;text-decoration:line-through">${escapeHtml(from)}</td>
           <td style="${cell}font-weight:600;color:${C.ink};text-align:right">${escapeHtml(toV)}</td></tr>`;
  });

  await sendEmail({
    to,
    subject: `Your trade pricing has been updated — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `Your ${SITE_BRAND} account pricing has been updated.`,
      heading: `Hi ${escapeHtml(name)}, your pricing has been updated`,
      bodyHtml:
        p(`We've made the following change${rows.length === 1 ? "" : "s"} to the pricing on your account:`) +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${rows.join("")}</table>` +
        p("Your new prices are already applied in the catalog the next time you sign in.", { muted: true, last: true }),
    }),
  });
}

/* -------------------------------------------------------------------------------------------------
 * Order emails (to the client)
 * ---------------------------------------------------------------------------------------------- */

export async function sendOrderConfirmationEmail(order: EmailOrder, opts: { orderUrl: string; placedByAdmin?: boolean }) {
  await sendEmail({
    to: order.recipients,
    subject: `Order confirmed: ${order.orderNumber} — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `We've received your order ${order.orderNumber} (${money(order.totalAmount)}).`,
      heading: `Thanks, ${escapeHtml(order.customerName)} — your order is confirmed`,
      bodyHtml:
        p(
          opts.placedByAdmin
            ? `Our trade team has placed the following order on your account. Please check the details below and let us know if anything needs changing.`
            : `We've received your order and our team is preparing it. You'll get another email when it ships.`
        ) +
        orderMetaTable(order) +
        orderItemsTable(order) +
        (order.customerNotes ? p(`<strong>Your notes:</strong> ${escapeHtml(order.customerNotes)}`, { muted: true }) : "") +
        p(
          `<strong>Payment:</strong> payment is offline. Your PDF invoice is available from the order page — please quote <strong>${escapeHtml(
            order.orderNumber
          )}</strong> when you pay.`,
          { muted: true }
        ),
      cta: { label: "View order & invoice", url: opts.orderUrl },
    }),
  });
}

const STATUS_COPY: Record<"SHIPPED" | "DELIVERED", { subject: string; heading: string; body: string }> = {
  SHIPPED: {
    subject: "Your order has shipped",
    heading: "Your order is on its way",
    body: "Good news — your order has been dispatched. Made-to-measure blinds usually arrive within 7–11 business days of ordering.",
  },
  DELIVERED: {
    subject: "Your order has been delivered",
    heading: "Your order has been delivered",
    body: "Your order has been marked as delivered. If anything is missing or damaged, reply to this email within 3 business days and we'll put it right.",
  },
};

export async function sendOrderStatusEmail(order: EmailOrder, status: "SHIPPED" | "DELIVERED", orderUrl: string) {
  const copy = STATUS_COPY[status];
  await sendEmail({
    to: order.recipients,
    subject: `${copy.subject}: ${order.orderNumber} — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `${copy.subject} (${order.orderNumber}).`,
      heading: copy.heading,
      bodyHtml: p(copy.body) + orderMetaTable(order) + orderItemsTable(order),
      cta: { label: "Track your order", url: orderUrl },
    }),
  });
}

export async function sendPaymentReceivedEmail(order: EmailOrder, orderUrl: string) {
  await sendEmail({
    to: order.recipients,
    subject: `Payment received: ${order.orderNumber} — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `We've received your payment of ${money(order.totalAmount)} for ${order.orderNumber}.`,
      heading: "Payment received — thank you",
      bodyHtml:
        p(`We've received your payment of <strong>${money(order.totalAmount)}</strong> for order <strong>${escapeHtml(order.orderNumber)}</strong>. The order is now marked as paid.`) +
        orderMetaTable(order),
      cta: { label: "View order", url: orderUrl },
    }),
  });
}

export async function sendOrderCreditNoteEmail(
  order: EmailOrder,
  creditNote: { creditNoteNumber: string; amount: string; reason: string | null },
  orderUrl: string
) {
  await sendEmail({
    to: order.recipients,
    subject: `Credit note ${creditNote.creditNoteNumber} issued — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `A credit note of ${money(creditNote.amount)} has been issued for ${order.orderNumber}.`,
      heading: "A credit note has been issued",
      bodyHtml:
        p(
          `We've issued credit note <strong>${escapeHtml(creditNote.creditNoteNumber)}</strong> for <strong>${money(
            creditNote.amount
          )}</strong> against order <strong>${escapeHtml(order.orderNumber)}</strong>. The order has been cancelled and won't be charged.`
        ) + (creditNote.reason ? p(`<strong>Reason:</strong> ${escapeHtml(creditNote.reason)}`, { muted: true }) : ""),
      cta: { label: "View order", url: orderUrl },
    }),
  });
}

export async function sendProductCreditNoteEmail(
  to: string,
  name: string,
  note: { creditNoteNumber: string; productName: string; size: string; quantity: number; reason: string | null }
) {
  await sendEmail({
    to,
    subject: `Credit note ${note.creditNoteNumber} issued — ${SITE_BRAND}`,
    html: renderEmailLayout({
      preheader: `Credit note ${note.creditNoteNumber} for ${note.quantity} × ${note.productName}.`,
      heading: `Hi ${escapeHtml(name)}, a credit note has been issued`,
      bodyHtml:
        p(
          `We've issued credit note <strong>${escapeHtml(note.creditNoteNumber)}</strong> to your account for <strong>${note.quantity} × ${escapeHtml(
            note.productName
          )}</strong> (${escapeHtml(note.size)}).`
        ) + (note.reason ? p(`<strong>Reason:</strong> ${escapeHtml(note.reason)}`, { muted: true, last: true }) : ""),
    }),
  });
}

/* -------------------------------------------------------------------------------------------------
 * Admin alerts
 * ---------------------------------------------------------------------------------------------- */

export async function sendAdminNewOrderEmail(order: EmailOrder, adminOrderUrl: string) {
  const to = adminNotificationRecipients();
  if (to.length === 0) return;
  await sendEmail({
    to,
    subject: `New order ${order.orderNumber} · ${order.customerBusinessName} · ${money(order.totalAmount)}`,
    html: renderEmailLayout({
      preheader: `${order.customerBusinessName} placed ${order.orderNumber} for ${money(order.totalAmount)}.`,
      heading: "New trade order",
      bodyHtml:
        p(
          `<strong>${escapeHtml(order.customerBusinessName)}</strong> (${escapeHtml(order.customerName)}, ${escapeHtml(
            order.customerEmail
          )}, ${escapeHtml(order.customerPhone)}) placed a new order.`
        ) +
        orderMetaTable(order) +
        orderItemsTable(order) +
        (order.customerNotes ? p(`<strong>Customer notes:</strong> ${escapeHtml(order.customerNotes)}`) : ""),
      cta: { label: "Open in admin", url: adminOrderUrl },
    }),
  });
}

export async function sendAdminNewApplicationEmail(
  applicant: { name: string; email: string; businessName: string | null; phone: string | null; city: string | null },
  adminClientsUrl: string
) {
  const to = adminNotificationRecipients();
  if (to.length === 0) return;
  const rows: [string, string][] = [
    ["Business", applicant.businessName ?? "—"],
    ["Contact", applicant.name],
    ["Email", applicant.email],
    ["Phone", applicant.phone ?? "—"],
    ["City", applicant.city ?? "—"],
  ];
  await sendEmail({
    to,
    subject: `New trade application: ${applicant.businessName ?? applicant.name}`,
    html: renderEmailLayout({
      preheader: `${applicant.businessName ?? applicant.name} applied for a trade account.`,
      heading: "New trade account application",
      bodyHtml:
        p("A new business has applied for a trade account and is waiting for review:") +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;background:${C.bg};border-radius:10px">${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:9px 14px;font-size:12px;color:${C.muted};width:35%">${k}</td><td style="padding:9px 14px;font-size:13px;font-weight:600;color:${C.ink}">${escapeHtml(
                v
              )}</td></tr>`
          )
          .join("")}</table>` +
        p("Approve the application and set their pricing from the Clients page.", { muted: true }),
      cta: { label: "Review application", url: adminClientsUrl },
    }),
  });
}

