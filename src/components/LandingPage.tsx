import Image from "next/image";
import Link from "next/link";
import { BrandWordmark } from "@/components/BrandWordmark";
import { ProductSwatch } from "@/components/ProductSwatch";
import { CATEGORY_ORDER } from "@/lib/category-order";
import { RETAIL_SITE_URL, SITE_BRAND, SUPPORT_EMAIL } from "@/lib/site";

const CATEGORY_DETAILS: Record<string, { blurb: string; image: string }> = {
  "Blackout Blinds": {
    blurb: "The Lumina honeycomb blind in four fabrics and two frame finishes, priced by size band.",
    image: "/brand/story.png",
  },
  "Top-Down & Split Blinds": {
    blurb: "Top-down and split-opening versions for bay windows, nurseries and street-facing rooms.",
    image: "/brand/gallery-1.webp",
  },
  "Frames & Fitting": {
    blurb: "No-drill tension kits, frame rail, end caps and fitting guides for your installers.",
    image: "/brand/product-front.png",
  },
  "Samples & Display": {
    blurb: "Swatch sets, fabric rolls and showroom demo blinds for your customers.",
    image: "/brand/gallery-2.webp",
  },
};

const STATS = [
  { k: "100%", v: "Light blocked, no edge bleed" },
  { k: "±1 mm", v: "Cutting precision" },
  { k: "5 min", v: "No-drill install" },
  { k: "4.8/5", v: "From 750+ homes" },
];

const TRUST = ["Trade-only pricing", "Made in Texas, USA", "OEKO-TEX® Standard 100", "1-year warranty", "Cordless & child-safe"];

const SEGMENTS = [
  {
    title: "Hotels & short-lets",
    body: "Blackout rooms that earn better reviews. Uniform finish across every room, and no damage to frames.",
  },
  {
    title: "Landlords & property managers",
    body: "Tension-mounted and removable. Fit between tenancies without drilling, and take them with you.",
  },
  {
    title: "Installers & interior designers",
    body: "Made-to-measure blinds plus fitting kits and spares, all on one account with your agreed pricing.",
  },
  {
    title: "Retailers & showrooms",
    body: "Stock the Lumina range with swatch sets, demo blinds and point-of-sale guides for your floor.",
  },
];

const BENEFITS = [
  {
    title: "Pricing set for your account",
    body: "Your account discount and any agreed per-product prices are applied automatically when you sign in.",
  },
  {
    title: "Sized for made-to-measure",
    body: "Every blind is listed by size band (max width × drop), so quoting and ordering is quick.",
  },
  {
    title: "Invoices and order tracking",
    body: "Download a PDF invoice for any order and follow it from created to shipped to delivered.",
  },
  {
    title: "Saved orders and full history",
    body: "Save an order to finish later, and find every past order in your account for quick reordering.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Apply for a trade account",
    body: "Enter your business name and contact details. It only takes a few minutes.",
  },
  {
    n: "02",
    title: "We approve and price your account",
    body: "Our trade team reviews each application and sets your account pricing before your first sign-in.",
  },
  {
    n: "03",
    title: "Sign in and order",
    body: "Browse the catalog at your prices, place orders and download invoices, whenever it suits you.",
  },
];

const SPECS = [
  ["Fabric", "Triple-layer thermal honeycomb, PVC-free"],
  ["Colours", "White, Cream, Graphite, Sky Blue"],
  ["Frames", "Aluminium, White or Graphite"],
  ["Opening", "Standard, top-down or split"],
  ["Size range", "20–250 cm wide, 30–300 cm drop"],
  ["Recess depth", "5–80 mm, uPVC, wood or aluminium frames"],
  ["Install", "No-drill tension mount, about 5 minutes"],
  ["Certification", "OEKO-TEX® Standard 100"],
];

const FAQ = [
  {
    q: "Who can open a trade account?",
    a: "Any registered business that buys blinds for resale, installation or its own properties: hotels, landlords, property managers, installers, designers and retailers.",
  },
  {
    q: "How is trade pricing set?",
    a: "When we approve your application we set an account discount and, where agreed, fixed prices for specific products. You'll see your prices as soon as you sign in.",
  },
  {
    q: "How do I pay?",
    a: "Payment is offline. Each order comes with a PDF invoice, so you can pay by bank transfer and quote your order number.",
  },
  {
    q: "Can I order sizes outside the listed bands?",
    a: "Every blind is made to measure within 20–250 cm wide and 30–300 cm drop. Choose the band that covers your window and add the exact measurements in your order notes.",
  },
  {
    q: "Is this the same as the Lumina retail store?",
    a: "No. The trade portal is separate from our consumer store and is for approved business accounts only.",
  },
];

type Role = "ADMIN" | "CUSTOMER" | null;

/** Where a signed-in user's "Dashboard" link should take them. */
function dashboardHref(role: Role): string {
  return role === "ADMIN" ? "/admin/orders" : "/catalog";
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden>
      <path d="m5 12.5 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`section-kicker ${light ? "!text-white/60" : ""}`}>
      <span aria-hidden className={`h-px w-6 ${light ? "bg-white/50" : "bg-accent"}`} />
      {children}
    </p>
  );
}

export function LandingPage({ role = null }: { role?: Role }) {
  const isSignedIn = role !== null;
  const dashHref = dashboardHref(role);

  return (
    <div className="min-h-screen bg-white">
      {/* Announcement bar */}
      <div className="bg-accent px-4 py-2 text-center text-xs font-semibold text-white">
        Trade accounts now open for hotels, landlords, installers and retailers
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-ink">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6">
          <Link href="/" aria-label={`${SITE_BRAND} home`}>
            <BrandWordmark tone="light" />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {[
              ["Range", "#range"],
              ["Who we supply", "#segments"],
              ["How it works", "#how"],
              ["Specs", "#specs"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="text-sm font-medium text-white/50 transition-colors hover:text-white">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <Link
                href={dashHref}
                className="inline-flex h-9 items-center rounded-[8px] bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-white/90"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="px-3 text-sm font-medium text-white/70 transition-colors hover:text-white">
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-9 items-center rounded-[8px] bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-white/90"
                >
                  Apply for trade
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <Image
          src="/brand/hero.webp"
          alt="Living room in total darkness behind a Lumina honeycomb blackout blind"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
        <div className="relative mx-auto max-w-[1280px] px-4 pb-20 pt-20 sm:px-6 md:pb-28 md:pt-28">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur">
              <span className="text-gold">★★★★★</span> 4.8/5 from 750+ homes · Wholesale · Trade only
            </p>
            <h1 className="font-serif-display mt-6 text-[clamp(2.4rem,1.4rem+3.6vw,4.2rem)] font-medium leading-[1.05] tracking-[-0.02em]">
              Total blackout,
              <br />
              <span className="italic text-white/80">at trade prices.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
              Lumina&apos;s custom-fit, no-drill honeycomb blackout blinds, supplied wholesale. Apply for a trade account,
              and once you&apos;re approved you can order online at your agreed prices.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              {isSignedIn ? (
                <Link
                  href={dashHref}
                  className="inline-flex h-12 items-center rounded-[8px] bg-white px-6 text-[15px] font-bold text-ink transition-colors hover:bg-white/90"
                >
                  Go to your dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex h-12 items-center rounded-[8px] bg-white px-6 text-[15px] font-bold text-ink transition-colors hover:bg-white/90"
                  >
                    Open a trade account
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center rounded-[8px] border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
            {!isSignedIn ? (
              <p className="mt-4 text-xs text-white/45">
                Applications are reviewed and priced by our trade team before your first order.
              </p>
            ) : null}
          </div>

          <dl className="mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-white/10 bg-white/10 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.k} className="bg-ink/70 px-5 py-4 backdrop-blur">
                <dt className="font-serif-display text-2xl text-white">{s.k}</dt>
                <dd className="mt-1 text-xs text-white/55">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-border bg-muted">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-5 sm:px-6">
          {TRUST.map((t) => (
            <span key={t} className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white">
                <Check />
              </span>
              {t}
            </span>
          ))}
        </div>
      </section>

      <main>
        {/* Range */}
        <section id="range" className="mx-auto max-w-[1280px] scroll-mt-24 px-4 py-20 sm:px-6 md:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Kicker>The trade range</Kicker>
              <h2 className="page-title mt-3 !text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)]">
                One blind, made for every window.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              The same honeycomb blackout blind our retail customers love, with the frames, fitting and display
              stock your business needs, all in one catalog.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_ORDER.map((cat) => {
              const d = CATEGORY_DETAILS[cat];
              return (
                <article key={cat} className="group overflow-hidden rounded-[12px] border border-border bg-white">
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    {d ? (
                      <Image
                        src={d.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif-display text-lg font-medium text-foreground">{cat}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d?.blurb}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Fabrics</span>
            {["White", "Cream", "Graphite", "Sky Blue"].map((c) => (
              <span key={c} className="inline-flex items-center gap-2 rounded-full border border-border px-2.5 py-1">
                <ProductSwatch name={`— ${c} / ${c === "Graphite" ? "Graphite" : "White"} frame`} size={18} />
                {c}
              </span>
            ))}
          </div>
        </section>

        {/* Segments */}
        <section id="segments" className="scroll-mt-24 bg-ink py-20 text-white md:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <Kicker light>Who we supply</Kicker>
            <h2 className="font-serif-display mt-3 max-w-2xl text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)] font-medium leading-tight">
              Built for businesses that take sleep seriously.
            </h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-[12px] border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
              {SEGMENTS.map((s, i) => (
                <div key={s.title} className="bg-ink p-6">
                  <span className="font-serif-display text-sm text-white/35">0{i + 1}</span>
                  <h3 className="mt-6 text-base font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Portal + benefits */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 py-20 sm:px-6 md:py-24 lg:grid-cols-[1fr_1fr]">
          <div>
            <Kicker>The trade portal</Kicker>
            <h2 className="page-title mt-3 !text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)]">
              A straightforward way to order in volume.
            </h2>
            <div className="mt-8 space-y-6">
              {BENEFITS.map((b) => (
                <div key={b.title} className="flex gap-4">
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent"
                  >
                    <Check />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">{b.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Portal preview visual */}
          <div className="relative">
            <div className="overflow-hidden rounded-[14px] border border-border bg-white shadow-[var(--shadow-lg)]">
              <div className="flex items-center justify-between bg-ink px-5 py-3">
                <BrandWordmark tone="light" />
                <span className="text-[11px] font-semibold text-white/50">Northwind Interiors LLC</span>
              </div>
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <span className="text-sm font-semibold text-foreground">Your catalog</span>
                <span className="badge badge-delivered">Trade price applied</span>
              </div>
              <div className="divide-y divide-border">
                {[
                  ["Honeycomb Blackout Blind — Graphite / Graphite frame", "Up to 120 × 180 cm", "$94.00", "$79.90"],
                  ["Honeycomb Blackout Blind — Cream / White frame", "Up to 90 × 150 cm", "$78.00", "$66.30"],
                  ["Split-Opening Blackout Blind — White / White frame", "Up to 150 × 210 cm", "$150.00", "$127.50"],
                  ["No-Drill Tension Mount Kit", "Box of 10 kits", "$79.00", "$67.15"],
                ].map(([name, size, list, yours]) => (
                  <div key={name} className="flex items-center gap-3 px-5 py-3">
                    <ProductSwatch name={name} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-foreground">{name}</p>
                      <p className="text-xs text-muted-foreground">{size}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground line-through">{list}</p>
                      <p className="text-sm font-semibold tabular-nums text-foreground">{yours}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between bg-muted px-5 py-3.5">
                <span className="text-xs font-medium text-muted-foreground">Account discount</span>
                <span className="text-sm font-semibold text-accent">15% off list</span>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-5 -left-5 hidden rounded-[10px] border border-border bg-white px-4 py-3 shadow-[var(--shadow-md)] sm:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Invoice LUM-20261204-0042</p>
              <p className="mt-0.5 text-sm font-semibold text-foreground">PDF ready ↓</p>
            </div>
          </div>
        </section>

        {/* How it works (prospective visitors only) */}
        {!isSignedIn ? (
          <section id="how" className="scroll-mt-24 border-y border-border bg-muted py-20 md:py-24">
            <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
              <Kicker>Getting started</Kicker>
              <h2 className="page-title mt-3 !text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)]">
                Three steps to your first order.
              </h2>
              <ol className="mt-10 grid gap-5 md:grid-cols-3">
                {STEPS.map((s) => (
                  <li key={s.n} className="relative rounded-[12px] border border-border bg-white p-6">
                    <span className="font-serif-display text-4xl text-accent">{s.n}</span>
                    <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}

        {/* Specs */}
        <section id="specs" className="mx-auto grid max-w-[1280px] scroll-mt-24 gap-12 px-4 py-20 sm:px-6 md:py-24 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-[320px] overflow-hidden rounded-[14px] bg-muted">
            <Image
              src="/brand/craftsmanship.webp"
              alt="Lumina frames being checked in the workshop"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <Kicker>Engineered for perfect sleep</Kicker>
            <h2 className="page-title mt-3 !text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)]">
              The specs your customers ask about.
            </h2>
            <dl className="mt-8 divide-y divide-border border-y border-border">
              {SPECS.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[140px_1fr] gap-4 py-3.5 text-sm">
                  <dt className="font-semibold text-foreground">{k}</dt>
                  <dd className="text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-border bg-muted py-20 md:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Kicker>FAQ</Kicker>
              <h2 className="page-title mt-3 !text-[clamp(1.9rem,1.3rem+1.8vw,2.8rem)]">Trade questions, answered.</h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Something else? Email{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-accent hover:underline">
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
            </div>
            <div className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-white">
              {FAQ.map((f) => (
                <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-foreground">
                    {f.q}
                    <span
                      aria-hidden
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA band */}
        <section className="relative overflow-hidden bg-ink text-white">
          <Image src="/brand/gallery-1.webp" alt="" fill sizes="100vw" className="object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/60 to-ink" />
          <div className="relative mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 md:py-28">
            <h2 className="font-serif-display mx-auto max-w-2xl text-[clamp(2rem,1.3rem+2.2vw,3.2rem)] font-medium leading-tight">
              {isSignedIn ? "Pick up where you left off." : "Ready to supply total darkness?"}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              {isSignedIn
                ? "Your catalog, pricing and order history are ready in your dashboard."
                : "Apply in a couple of minutes. Once we've approved and priced your account, your catalog and ordering are ready to go."}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              {isSignedIn ? (
                <Link
                  href={dashHref}
                  className="inline-flex h-12 items-center rounded-[8px] bg-white px-6 text-[15px] font-bold text-ink transition-colors hover:bg-white/90"
                >
                  Go to your dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex h-12 items-center rounded-[8px] bg-white px-6 text-[15px] font-bold text-ink transition-colors hover:bg-white/90"
                  >
                    Open a trade account
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center rounded-[8px] border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/8 bg-ink text-white">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BrandWordmark tone="light" size="lg" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/50">
              Wholesale supply of Lumina custom-fit, no-drill blackout blinds. Manufactured in Texas, USA.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">Trade portal</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li>
                <Link href="/register" className="hover:text-white">
                  Apply for an account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/forgot-password" className="hover:text-white">
                  Reset password
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">Contact</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white">
                  {SUPPORT_EMAIL}
                </a>
              </li>
              <li>
                <a href={RETAIL_SITE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Shopping for your home? Visit the Lumina store ↗
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/8">
          <p className="mx-auto max-w-[1280px] px-4 py-5 text-xs text-white/35 sm:px-6">
            © {new Date().getFullYear()} {SITE_BRAND}. Trade accounts only. Payments are offline.
          </p>
        </div>
      </footer>
    </div>
  );
}
