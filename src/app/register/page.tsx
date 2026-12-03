import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { RegisterForm } from "@/components/RegisterForm";
import { getSession } from "@/lib/auth/get-session";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await getSession();
  if (session?.role === "ADMIN") {
    redirect("/admin/orders");
  }
  if (session?.role === "CUSTOMER") {
    redirect("/catalog");
  }

  await searchParams;

  return (
    <AuthLayout
      wide
      title="Apply for a trade account"
      subtitle="Tell us about your business. Our team reviews every application and sets your trade pricing before your first order."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="space-y-3"><div className="skeleton-bar" /><div className="skeleton-bar" /></div>}>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
