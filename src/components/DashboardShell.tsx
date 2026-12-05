import Link from "next/link";
import { SidebarNavLink } from "@/components/SidebarNavLink";
import { LogoutButton } from "@/components/LogoutButton";
import { BrandWordmark } from "@/components/BrandWordmark";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db";

type DashboardRole = "ADMIN" | "CUSTOMER";
type NavIcon = "orders" | "clients" | "products" | "reports" | "profile" | "catalog" | "cart" | "checkout" | "saved";
type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  match?: "exact" | "prefix";
  excludePrefixes?: string[];
};

const ROLE_META: Record<
  DashboardRole,
  {
    label: string;
    home: string;
    subtitle: string;
    links: NavItem[];
  }
> = {
  ADMIN: {
    label: "Admin",
    home: "/admin/orders",
    subtitle: "Operations",
    links: [
      { href: "/admin/orders", label: "Orders", icon: "orders", match: "prefix" },
      { href: "/admin/clients", label: "Clients", icon: "clients", match: "prefix" },
      { href: "/admin/products", label: "Products", icon: "products", match: "prefix" },
      { href: "/admin/reports/products-sold", label: "Reports", icon: "reports", match: "prefix" },
    ],
  },
  CUSTOMER: {
    label: "Trade account",
    home: "/catalog",
    subtitle: "Account",
    links: [
      { href: "/catalog", label: "Catalog", icon: "catalog", match: "prefix" },
      { href: "/cart", label: "Cart", icon: "cart" },
      { href: "/orders/checkout", label: "Checkout", icon: "checkout" },
      {
        href: "/orders",
        label: "Orders",
        icon: "orders",
        match: "prefix",
        excludePrefixes: ["/orders/checkout", "/orders/saved"],
      },
      { href: "/orders/saved", label: "Saved orders", icon: "saved" },
      { href: "/profile", label: "Profile", icon: "profile" },
    ],
  },
};

function NavIconGlyph({ icon }: { icon: NavIcon }) {
  const common = { "aria-hidden": true, viewBox: "0 0 24 24", className: "h-4 w-4", fill: "none", stroke: "currentColor", strokeWidth: 1.7 } as const;
  switch (icon) {
    case "orders":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "clients":
      return (
        <svg {...common}>
          <path d="M16 19a4 4 0 0 0-8 0" />
          <circle cx="12" cy="11" r="3.2" />
          <path d="M19.5 18a3.2 3.2 0 0 0-2.4-3.1M4.5 18a3.2 3.2 0 0 1 2.4-3.1" />
        </svg>
      );
    case "products":
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="16" rx="1" />
          <path d="M8 4v16M11 4v16M14 4v16M17 4v16" />
        </svg>
      );
    case "reports":
      return (
        <svg {...common}>
          <path d="M5 19V10M12 19V5M19 19v-6" />
        </svg>
      );
    case "profile":
      return (
        <svg {...common}>
          <circle cx="12" cy="8.5" r="3.2" />
          <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
        </svg>
      );
    case "catalog":
      return (
        <svg {...common}>
          <path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" />
        </svg>
      );
    case "cart":
      return (
        <svg {...common}>
          <circle cx="10" cy="19" r="1.5" />
          <circle cx="17" cy="19" r="1.5" />
          <path d="M3.5 5h2l1.8 9.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H7.2" />
        </svg>
      );
    case "saved":
      return (
        <svg {...common}>
          <path d="M7 4.5h10v15l-5-3.5-5 3.5z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M5 12.5 9.5 17 19 7" />
        </svg>
      );
  }
}

function initials(label: string): string {
  const parts = label.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "L";
}

function NavBlock({ role, compact = false }: { role: DashboardRole; compact?: boolean }) {
  return ROLE_META[role].links.map((item) => (
    <SidebarNavLink
      key={item.href}
      href={item.href}
      match={item.match}
      excludePrefixes={item.excludePrefixes}
      compact={compact}
      icon={<NavIconGlyph icon={item.icon} />}
    >
      {item.label}
    </SidebarNavLink>
  ));
}

/** Dashboard layout: fixed left sidebar on desktop, sticky top bar with a scrolling nav row on mobile. */
export async function DashboardShell({ role, children }: { role: DashboardRole; children: React.ReactNode }) {
  const meta = ROLE_META[role];
  const session = await getSession();
  let accountLabel: string | undefined;
  let businessName: string | undefined;
  if (session?.sub) {
    const row = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { name: true, email: true, businessName: true },
    });
    accountLabel = row?.name?.trim() || row?.email || session.email;
    businessName = row?.businessName?.trim() || undefined;
  }
  const display = accountLabel ?? meta.label;

  return (
    <div className="relative min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-60 flex-col border-r border-white/8 bg-ink text-white md:flex">
        <div className="border-b border-white/10 px-5 pb-5 pt-6">
          <Link href={meta.home} aria-label="Lumina Trade home">
            <BrandWordmark tone="light" tag={role === "ADMIN" ? "Admin" : "Trade"} />
          </Link>
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/45">{meta.subtitle}</p>
        </div>

        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col px-3 py-6">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">Navigation</p>
          <div className="mt-2 space-y-1.5 overflow-y-auto pr-1">
            <NavBlock role={role} />
          </div>
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="rounded-[12px] border border-white/12 bg-white/6 p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold tracking-wide text-white"
              >
                {initials(display)}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium text-white/92" title={display}>
                  {display}
                </p>
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">
                  {businessName ?? meta.label}
                </p>
              </div>
            </div>
            <LogoutButton className="!mt-3 !h-9 w-full justify-center rounded-[10px] border border-white/20 bg-white/10 px-2.5 text-[11px] font-semibold text-white hover:!bg-white/15" />
          </div>
        </div>
      </aside>

      {/* Mobile / tablet: top bar + scrolling nav */}
      <div className="sticky top-0 z-40 border-b border-white/8 bg-ink px-4 py-3 text-white md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link href={meta.home} aria-label="Lumina Trade home">
              <BrandWordmark tone="light" tag={role === "ADMIN" ? "Admin" : "Trade"} />
            </Link>
            <p className="mt-1 truncate text-[11px] text-white/50">{display}</p>
          </div>
          <LogoutButton className="!h-9 !w-auto shrink-0 justify-center rounded-[10px] border border-white/20 px-3 text-xs font-semibold text-white/85 hover:!bg-white/10 hover:!text-white" />
        </div>
        <nav
          aria-label="Main"
          className="-mx-1 mt-3 flex snap-x gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <NavBlock role={role} compact />
        </nav>
      </div>

      <div className="md:pl-60">
        <main className="relative px-4 pb-12 pt-6 md:px-6 md:py-8 lg:px-8">
          <div className="mx-auto max-w-[1520px]">
            <div className="dashboard-surface">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
