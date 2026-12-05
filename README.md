# Lumina Trade — B2B ordering portal

Wholesale portal for **Lumina Blackout Blinds**, separate from the consumer store at
[luminablackoutblinds.com](https://www.luminablackoutblinds.com) and meant to run on its own domain.

One **admin** team manages products, clients, pricing and orders; approved **trade customers** browse the
catalog at their own prices, place orders and download PDF invoices. Payments are **offline**.

## Features

**Trade customers**
- Apply for a trade account (application → admin approval → sign in), with confirmation emails
- Catalog grouped by category, variants (size bands) with live stock, account-specific prices
- Cart → checkout with business details, notes and a customer PO reference
- Save an order for later and resume it (prices refresh on resume)
- Order history, order detail, status and payment tracking, PDF invoice download
- "Order again" on any past order: copies its lines into the cart at today's prices, capped at available stock
- Profile with business, invoice and delivery addresses; password reset by email

**Admin**
- Orders: grouped by day, sortable, status (Created → Shipped → Delivered) and payment (Unpaid / Paid) updates, PDF invoices
- Create an order on behalf of a client, with shared drafts and manual line prices
- Credit notes: whole-order credit notes (restock) and product credit notes per client
- Clients: approve / reject applications, edit profiles, set a % discount, fixed per-variant prices and hidden products (the client is emailed price changes)
- Products: create / edit / activate / deactivate / delete, variants with units (piece, meter, box, roll), restocks with cost, stock adjustments with reasons
- Reports: products sold

**Email notifications** (sent through Resend after the response, so a failed email never blocks an action;
without `RESEND_API_KEY` they are printed to the server console instead)

| Event | Client receives | Admin receives |
|-------|-----------------|----------------|
| Trade application submitted | Application received | New application alert |
| Application approved / rejected | Welcome + sign-in link / Application declined | — |
| Client pricing changed | Pricing updated (old → new) | — |
| Order placed by client | Order confirmation with lines and total | New order alert |
| Order placed by admin for client | Order confirmation ("placed on your account") | — |
| Status → Shipped / Delivered | Shipped / Delivered update | — |
| Payment → Paid | Payment received | — |
| Order credit note / product credit note | Credit note issued | — |
| Forgot password | Reset link (1 hour) | — |

Client order emails go to the checkout email and the account email (if different). Admin alerts go to
`ADMIN_NOTIFICATION_EMAIL` (comma-separated), falling back to `ADMIN_EMAIL`.

Stock is decremented inside a transaction with a `stock >= quantity` guard, so concurrent orders cannot oversell.

## Tech stack

Next.js 16 (App Router, React 19), Tailwind CSS 4, PostgreSQL + Prisma, JWT in an httpOnly cookie,
pdfkit for invoices, Resend for email.

## Local setup

1. **Install**

   ```bash
   npm install
   ```

2. **Database**: start Postgres (Docker Desktop must be running):

   ```bash
   docker compose up -d
   ```

3. **Environment**

   ```bash
   cp .env.example .env
   ```

   Set `JWT_SECRET` (32+ random characters). `RESEND_API_KEY` / `EMAIL_FROM` are only needed for email
   (password reset, application and approval notices).

4. **Migrate and seed**

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

   The seed creates the admin and an approved demo customer from `ADMIN_*` / `CUSTOMER_*` in `.env`
   (set `SEED_DEMO_CUSTOMER=false` to skip the demo customer), and loads the Lumina trade catalog. It is safe
   to run again: existing accounts, products, prices and stock are never changed or deleted. It loads (19 products across Blackout Blinds, Top-Down & Split Blinds,
   Frames & Fitting, Samples & Display). Optionally, put `prisma/Products.xlsx` (columns **Category**,
   **ProductName**, **Price**, **Stock**, optional **Size**, **Unit**) to import more products.

5. **Run**

   ```bash
   npm run dev
   ```

   | Role | Email | Password |
   |------|-------|----------|
   | Admin | `info@luminablackoutblinds.com` | `LuminaAdmin#2026!` |
   | Customer | `buyer@example.com` | `LuminaTrade#2026!` |

   Change both before deploying.

> **Windows:** `npm run build` runs `prisma generate` first. If a dev server is running it holds the Prisma
> engine file, and the build fails with `EPERM … rename`. Stop the dev server first.

## Before going live

- Fill in the real company details in `src/lib/site.ts` (address, phone, tax ID, bank details): they print on every invoice.
- Review the trade prices and size bands in the admin (or in `prisma/seed.ts` before seeding).
- Verify the sender domain in Resend, then set `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` and `ADMIN_NOTIFICATION_EMAIL`.
- Set `NEXT_PUBLIC_BASE_URL` to the portal's public URL (used in email links). It is read when the site is
  built, so redeploy after setting or changing it.
- Rejecting a client signs them out immediately (sessions are re-checked against the account on every request).

## Project structure

```
prisma/            schema.prisma, migrations/, seed.ts
public/brand/      Lumina photography
src/app/           pages (landing, auth, catalog, cart, orders, profile, admin/*) and api/* route handlers
src/components/    UI (DashboardShell left sidebar, AuthLayout, LandingPage, CatalogCart, admin tools…)
src/lib/           db, auth (JWT), email, cart storage, site/brand constants
src/server/        services (orders, products, auth, invoices, saved orders), zod validation
src/proxy.ts       route protection (public: /, /login, /register, password reset)
```
