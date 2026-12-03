import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";
import { getSession } from "@/lib/auth/get-session";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await getSession();
  if (session?.role === "ADMIN") {
    redirect("/admin/orders");
  }
  if (session?.role === "CUSTOMER") {
    redirect("/catalog");
  }

  const sp = await searchParams;
  const next = sp.next;
  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : "/register";

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your trade account to order, download invoices and track deliveries."
      footer={
        <>
          New to Lumina Trade?{" "}
          <Link href={registerHref} className="font-semibold text-accent hover:underline">
            Apply for a trade account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="space-y-3"><div className="skeleton-bar" /><div className="skeleton-bar" /></div>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
