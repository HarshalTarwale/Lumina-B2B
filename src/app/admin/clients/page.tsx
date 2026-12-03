import { AdminClientsBody } from "@/components/AdminClientsBody";
import { DashboardShell } from "@/components/DashboardShell";
import { getSession, redirectToSignIn } from "@/lib/auth/get-session";

export default async function AdminClientsPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirectToSignIn();
  }

  return (
    <DashboardShell role="ADMIN">
      <AdminClientsBody />
    </DashboardShell>
  );
}
