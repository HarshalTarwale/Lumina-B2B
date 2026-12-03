import Link from "next/link";
import { BrandWordmark } from "@/components/BrandWordmark";

export function GuestShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-ink text-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Lumina Trade home">
            <BrandWordmark tone="light" />
          </Link>
          <nav className="flex items-center gap-5">
            <Link href="/catalog" className="text-[13.5px] font-medium text-white/60 transition-colors hover:text-white">
              Catalog
            </Link>
            <Link href="/login" className="text-[13.5px] font-medium text-white/60 transition-colors hover:text-white">
              Sign in
            </Link>
            <Link
              href="/register"
              className="hidden h-8 items-center rounded-[7px] bg-white px-3 text-xs font-bold text-ink transition-colors hover:bg-white/90 sm:inline-flex"
            >
              Apply for trade
            </Link>
          </nav>
        </div>
      </header>
      <div className="border-b border-border bg-white">
        <p className="mx-auto max-w-[1440px] px-4 py-2.5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          You&apos;re browsing the public trade catalog.{" "}
          <Link href="/login?next=/catalog" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>{" "}
          to see your account pricing and place orders.
        </p>
      </div>
      <main className="mx-auto max-w-[1440px] px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="content-stack">{children}</div>
      </main>
    </div>
  );
}
