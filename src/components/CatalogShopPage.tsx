import { CatalogCart } from "@/components/CatalogCart";
import { DashboardShell } from "@/components/DashboardShell";
import { GuestShell } from "@/components/GuestShell";
import { PageHeader } from "@/components/PageHeader";
import { getSession } from "@/lib/auth/get-session";

export async function CatalogShopPage() {
  const session = await getSession();
  const isCustomer = session?.role === "CUSTOMER";

  const inner = (
    <>
      <PageHeader
        kicker="Trade catalog"
        title="Lumina blackout blinds & fitting"
        subtitle="Honeycomb blackout blinds priced by size band (max width × drop), plus frames, fitting kits and samples. Add lines to your cart and check out when you're ready."
      />
      <CatalogCart isCustomer={isCustomer} />
    </>
  );

  if (isCustomer) {
    return <DashboardShell role="CUSTOMER">{inner}</DashboardShell>;
  }
  return <GuestShell>{inner}</GuestShell>;
}
