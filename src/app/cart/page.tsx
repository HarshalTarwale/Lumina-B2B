import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { PageHeader } from "@/components/PageHeader";
import { CartReviewClient } from "@/components/CartReviewClient";
import { getSession } from "@/lib/auth/get-session";

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ reordered?: string; reduced?: string; unavailable?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "CUSTOMER") {
    redirect("/login?next=/cart");
  }

  const sp = await searchParams;
  const reordered = Number(sp.reordered) || 0;
  const reduced = Number(sp.reduced) || 0;
  const unavailable = Number(sp.unavailable) || 0;

  return (
    <DashboardShell role="CUSTOMER">
      <div className="content-stack">
        <PageHeader
          kicker="Order workflow"
          title="Cart"
          subtitle="Review products added from catalog, adjust quantities, then continue to checkout."
        />
        {reordered > 0 ? (
          <div className="alert-success">
            Added {reordered} line{reordered === 1 ? "" : "s"} from your previous order at today&apos;s prices.
            {reduced > 0 ? ` ${reduced} line${reduced === 1 ? " was" : "s were"} reduced to the stock available.` : ""}
            {unavailable > 0 ? ` ${unavailable} item${unavailable === 1 ? " is" : "s are"} no longer available.` : ""}
          </div>
        ) : null}
        <CartReviewClient />
      </div>
    </DashboardShell>
  );
}
