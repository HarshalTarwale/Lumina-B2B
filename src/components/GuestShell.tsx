import Link from "next/link";
import { BrandWordmark } from "@/components/BrandWordmark";

export function GuestShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="landing-bg min-h-screen">
      <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 rounded-[16px] border border-white/80 bg-white/90 px-4 py-3 shadow-[0_18px_40px_-30px_rgba(19,23,32,0.35)] backdrop-blur-xl sm:px-5">
          <Link href="/" aria-label="Lumina Trade home" className="leading-none">
            <BrandWordmark tag={null} />
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Trade catalog
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="btn-accent !h-10 !rounded-[10px] px-4">
              Apply for trade
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 md:pt-8">
        <p className="mb-6 rounded-[12px] border border-border bg-white px-4 py-3 text-xs text-muted-foreground">
          You&apos;re browsing the public trade catalog.{" "}
          <Link href="/login?next=/catalog" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>{" "}
          to see your account pricing and place orders.
        </p>
        <div className="content-stack">{children}</div>
      </main>
    </div>
  );
}
