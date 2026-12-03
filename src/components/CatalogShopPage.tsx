import { CatalogCart } from "@/components/CatalogCart";
import { DashboardShell } from "@/components/DashboardShell";
import { GuestShell } from "@/components/GuestShell";
import { PageHeader } from "@/components/PageHeader";
import { getSession, redirectToSignIn } from "@/lib/auth/get-session";

export async function CatalogShopPage() {
  const session = await getSession();
  const isCustomer = session?.role === "CUSTOMER";
  // The proxy only lets signed-in users reach the catalog; no valid session here means the account was
  // rejected or removed since the cookie was issued, so clear it and ask them to sign in again.
  if (!isCustomer) redirectToSignIn("/catalog");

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
