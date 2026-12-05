import Image from "next/image";
import Link from "next/link";
import { BrandWordmark } from "@/components/BrandWordmark";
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

const FEATURES = [
  { title: "Trade only", body: "Approved accounts with agreed pricing" },
  { title: "Order online", body: "Place orders whenever it suits you" },
  { title: "Made to measure", body: "20–250 cm wide, 30–300 cm drop" },
  { title: "No-drill install", body: "Tension mount, about 5 minutes" },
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

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">{children}</p>;
}

const H2 = "font-serif-display mt-3 text-[clamp(1.8rem,1.3rem+1.6vw,2.6rem)] font-medium leading-tight tracking-[-0.02em] text-ink";

export function LandingPage({ role = null }: { role?: Role }) {
  const isSignedIn = role !== null;
  const dashHref = dashboardHref(role);

  return (
    <div className="landing-bg min-h-screen">
      {/* Floating header card */}
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 rounded-[16px] border border-white/80 bg-white/90 px-4 py-3 shadow-[0_18px_40px_-30px_rgba(19,23,32,0.35)] backdrop-blur-xl sm:px-5">
          <Link href="/" aria-label={`${SITE_BRAND} home`} className="leading-none">
            <BrandWordmark tag={null} />
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Trade portal
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            {isSignedIn ? (
              <Link href={dashHref} className="btn-accent !h-10 !rounded-[10px] px-4">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                  Sign in
                </Link>
                <Link href="/register" className="btn-accent !h-10 !rounded-[10px] px-4">
                  Open a trade account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Hero: copy left, catalogue card right */}
        <section className="grid items-center gap-12 pb-14 pt-14 md:pt-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
              Wholesale · Trade only
            </p>
            <h1 className="font-serif-display mt-6 text-[clamp(2.4rem,1.4rem+3.4vw,4rem)] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
              Total blackout, <span className="italic text-accent">at trade prices.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              Lumina&apos;s custom-fit, no-drill honeycomb blackout blinds, supplied wholesale. Apply for a trade account,
              and once you&apos;re approved you can order online at your agreed prices.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isSignedIn ? (
                <Link href={dashHref} className="btn-accent !h-12 !rounded-[10px] px-6 text-[15px]">
                  Go to your dashboard
                </Link>
              ) : (
                <>
                  <Link href="/register" className="btn-accent !h-12 !rounded-[10px] px-6 text-[15px]">
                    Open a trade account
                  </Link>
                  <Link href="/login" className="btn-secondary !h-12 !rounded-[10px] px-6 text-[15px]">
                    Sign in
                  </Link>
                </>
              )}
            </div>
            {!isSignedIn ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Applications are reviewed and priced by our trade team before your first order.
              </p>
            ) : null}
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[14px] border border-border bg-white shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <span className="text-sm font-semibold text-foreground">Your catalog</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
                  Trade price applied
                </span>
              </div>
              <ul className="divide-y divide-border">
                {CATEGORY_ORDER.map((cat) => (
                  <li key={cat}>
                    <Link
                      href="/catalog"
                      className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/60"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-foreground">{cat}</span>
                        <span className="block text-xs text-muted-foreground">Priced to your account</span>
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">View</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between bg-muted px-5 py-3.5 text-xs">
                <span className="text-muted-foreground">Categories</span>
                <span className="font-semibold text-foreground">Your prices applied</span>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-5 -left-5 hidden rounded-[10px] border border-border bg-white px-3 py-2 shadow-[var(--shadow-md)] sm:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Invoice</p>
              <p className="text-xs font-semibold text-foreground">PDF ready</p>
            </div>
          </div>
        </section>

        {/* Feature strip */}
        <section className="grid gap-6 border-y border-border py-7 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title}>
              <p className="text-sm font-semibold text-foreground">{f.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </section>

        {/* Getting started (prospective visitors only) */}
        {!isSignedIn ? (
          <section id="how" className="scroll-mt-28 pt-20">
            <Kicker>Getting started</Kicker>
            <h2 className={H2}>Three steps to your first order.</h2>
            <ol className="mt-8 grid gap-5 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded-[14px] border border-border bg-white p-6 shadow-[var(--shadow-sm)]">
                  <span className="font-serif-display text-2xl text-accent">{s.n}</span>
                  <h3 className="mt-3 text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {/* What we supply */}
        <section id="range" className="scroll-mt-28 pt-20">
          <Kicker>What we supply</Kicker>
          <h2 className={H2}>Blackout blinds and fitting in one catalog.</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_ORDER.map((cat) => {
              const d = CATEGORY_DETAILS[cat];
              return (
                <article
                  key={cat}
                  className="group flex flex-col overflow-hidden rounded-[14px] border border-border bg-white shadow-[var(--shadow-sm)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted">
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
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-semibold text-foreground">{cat}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{d?.blurb}</p>
                    <Link
                      href="/catalog"
                      className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent hover:underline"
                    >
                      Trade catalog
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Why order with us + CTA band */}
        <section className="pb-16 pt-20">
          <div className="rounded-[16px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-10">
            <Kicker>Why order with us</Kicker>
            <h2 className={H2}>A straightforward way to order in volume.</h2>
            <div className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">
              {BENEFITS.map((b) => (
                <div key={b.title} className="flex gap-4">
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-accent/10 text-accent"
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

          <div className="relative mt-6 overflow-hidden rounded-[16px] bg-ink px-6 py-14 text-center text-white sm:py-16">
            <Image src="/brand/hero.webp" alt="" fill sizes="100vw" className="object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/50 to-ink" />
            <div className="relative">
              <h2 className="font-serif-display mx-auto max-w-2xl text-[clamp(1.9rem,1.3rem+2vw,3rem)] font-medium leading-tight">
                {isSignedIn ? "Pick up where you left off." : "Open your trade account today."}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                {isSignedIn
                  ? "Your catalog, pricing and order history are ready in your dashboard."
                  : "Apply in a couple of minutes. Once we've approved and priced your account, your catalog and ordering are ready to go."}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {isSignedIn ? (
                  <Link
                    href={dashHref}
                    className="inline-flex h-12 items-center rounded-[10px] bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-white/90"
                  >
                    Go to your dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex h-12 items-center rounded-[10px] bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-white/90"
                    >
                      Open a trade account
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex h-12 items-center rounded-[10px] border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Simple footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <BrandWordmark />
            <p className="mt-2 text-xs text-muted-foreground">
              Wholesale Lumina custom-fit, no-drill blackout blinds.{" "}
              <a href={RETAIL_SITE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                Shopping for your home? Visit the Lumina store ↗
              </a>
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-foreground">
              {SUPPORT_EMAIL}
            </a>
            <span>
              © {new Date().getFullYear()} {SITE_BRAND}
            </span>
          </nav>
        </div>
      </footer>
    </div>
  );
}
