"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function useIsActive(href: string, match: "exact" | "prefix", excludePrefixes: string[]) {
  const pathname = usePathname();
  const excluded = excludePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return !excluded && (match === "prefix" ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href);
}

/**
 * Navigation link for the dashboard's top bar.
 * `variant="bar"` renders the desktop tab (underline when active), `variant="pill"` the mobile scroller chip.
 */
export function SidebarNavLink({
  href,
  children,
  match = "exact",
  icon,
  variant = "bar",
  excludePrefixes = [],
}: {
  href: string;
  children: React.ReactNode;
  match?: "exact" | "prefix";
  icon?: React.ReactNode;
  variant?: "bar" | "pill";
  excludePrefixes?: string[];
}) {
  const active = useIsActive(href, match, excludePrefixes);

  if (variant === "pill") {
    return (
      <Link
        href={href}
        prefetch={false}
        aria-current={active ? "page" : undefined}
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
          active
            ? "border-white bg-white text-ink"
            : "border-white/15 text-white/65 hover:border-white/30 hover:text-white"
        }`}
      >
        {icon ? <span aria-hidden>{icon}</span> : null}
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex h-14 items-center gap-2 whitespace-nowrap px-1 text-[13.5px] font-medium transition-colors ${
        active ? "text-white" : "text-white/50 hover:text-white"
      }`}
    >
      {icon ? (
        <span aria-hidden className={active ? "text-white" : "text-white/40"}>
          {icon}
        </span>
      ) : null}
      {children}
      <span
        aria-hidden
        className={`absolute inset-x-0 -bottom-px h-[2px] rounded-full transition-colors ${active ? "bg-accent" : "bg-transparent"}`}
      />
    </Link>
  );
}
