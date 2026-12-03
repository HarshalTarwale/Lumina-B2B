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
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-ink text-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-8 px-4 sm:px-6 lg:px-8">
          <Link href={meta.home} className="shrink-0" aria-label="Lumina Trade home">
            <BrandWordmark tone="light" tag={role === "ADMIN" ? "Admin" : "Trade"} />
          </Link>

          <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center gap-6 lg:flex">
            {meta.links.map((item) => (
              <SidebarNavLink
                key={item.href}
                href={item.href}
                match={item.match}
                excludePrefixes={item.excludePrefixes}
                icon={<NavIconGlyph icon={item.icon} />}
              >
                {item.label}
              </SidebarNavLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span
                aria-hidden
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold tracking-wide text-white"
              >
                {initials(display)}
              </span>
              <div className="max-w-[180px] leading-tight">
                <p className="truncate text-[13px] font-semibold text-white" title={display}>
                  {display}
                </p>
                <p className="truncate text-[10.5px] text-white/45">{businessName ?? meta.label}</p>
              </div>
            </div>
            <LogoutButton className="!h-8 !w-auto rounded-[7px] border border-white/15 px-3 text-xs font-semibold text-white/80 hover:!bg-white/10 hover:!text-white" />
          </div>
        </div>

        {/* Mobile / tablet nav */}
        <div className="border-t border-white/8 lg:hidden">
          <nav
            aria-label="Main"
            className="mx-auto flex max-w-[1440px] gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
          >
            {meta.links.map((item) => (
              <SidebarNavLink
                key={item.href}
                href={item.href}
                match={item.match}
                excludePrefixes={item.excludePrefixes}
                variant="pill"
              >
                {item.label}
              </SidebarNavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="dashboard-surface">{children}</div>
      </main>
    </div>
  );
}
