"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Navigation link for the dashboard sidebar (dark Lumina ink background).
 * `compact` renders the smaller chip used in the mobile scrolling nav.
 */
export function SidebarNavLink({
  href,
  children,
  match = "exact",
  icon,
  compact = false,
  excludePrefixes = [],
}: {
  href: string;
  children: React.ReactNode;
  match?: "exact" | "prefix";
  icon?: React.ReactNode;
  compact?: boolean;
  excludePrefixes?: string[];
}) {
  const pathname = usePathname();
  const excluded = excludePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const active =
    !excluded && (match === "prefix" ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href);

  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={active ? "page" : undefined}
      className={`group ${compact ? "shrink-0 snap-start whitespace-nowrap px-3 py-2 text-xs" : "min-w-0 px-3.5 py-2.5 text-sm"} flex items-center gap-2.5 rounded-[12px] border font-medium transition-all duration-200 ${
        active
          ? "border-white/20 bg-white/12 text-white"
          : "border-transparent text-white/65 hover:border-white/10 hover:bg-white/8 hover:text-white"
      }`}
    >
      {icon ? (
        <span
          aria-hidden
          className={`inline-flex ${compact ? "h-5 w-5 rounded-[7px]" : "h-7 w-7 rounded-[8px]"} shrink-0 items-center justify-center transition-colors ${
            active ? "bg-accent text-white" : "bg-white/8 text-white/70 group-hover:bg-white/14 group-hover:text-white"
          }`}
        >
          {icon}
        </span>
      ) : null}
      <span className={compact ? "whitespace-nowrap" : "truncate"}>{children}</span>
    </Link>
  );
}
