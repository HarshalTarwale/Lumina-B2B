import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandWordmark } from "@/components/BrandWordmark";

const POINTS = [
  "Account pricing applied to every line",
  "PDF invoices and live order tracking",
  "Save orders and reorder in a few clicks",
];

/** Split-screen auth layout: brand photo panel on the left (desktop), form on the right. */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="auth-shell grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src="/brand/hero.webp"
          alt="A room darkened by a Lumina honeycomb blackout blind"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/" aria-label="Lumina Trade home">
            <BrandWordmark tone="light" size="lg" />
          </Link>
          <div className="max-w-md text-white">
            <p className="font-serif-display text-[2rem] leading-[1.15]">
              Total darkness, supplied at trade scale.
            </p>
            <ul className="mt-6 space-y-2.5">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-white/75">
                  <span aria-hidden className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/12">
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.6">
                      <path d="m5 12.5 4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section className="flex min-h-screen flex-col bg-white">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10 lg:hidden">
          <Link href="/" aria-label="Lumina Trade home">
            <BrandWordmark />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className={`auth-panel ${wide ? "max-w-xl" : "max-w-md"}`}>
            <div className="mb-7">
              <h1 className="page-title">{title}</h1>
              {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>
            {children}
            {footer ? <div className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">{footer}</div> : null}
          </div>
        </div>
        <p className="px-6 pb-6 text-center text-xs text-muted-foreground sm:px-10">
          <Link href="/" className="hover:text-foreground">
            ← Back to Lumina Trade
          </Link>
        </p>
      </section>
    </div>
  );
}
