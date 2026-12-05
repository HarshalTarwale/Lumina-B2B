import Link from "next/link";
import type { ReactNode } from "react";
import { BrandWordmark } from "@/components/BrandWordmark";

/** Auth layout: a single centred card on a soft gradient background. */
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
    <div className="auth-shell">
      <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
        <section className="auth-panel">
          <div className="mb-6 space-y-3">
            <Link href="/" aria-label="Lumina Trade home" className="inline-block">
              <BrandWordmark />
            </Link>
            <h1 className="pt-2 font-serif-display text-[1.65rem] font-medium leading-tight tracking-[-0.02em] text-ink">
              {title}
            </h1>
            {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
          {children}
          {footer ? <div className="mt-5 text-sm text-muted-foreground">{footer}</div> : null}
        </section>
        <p className="mt-5 text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← Back to Lumina Trade
          </Link>
        </p>
      </div>
    </div>
  );
}
