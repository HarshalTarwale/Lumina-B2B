"use client";

import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiJson } from "@/lib/api-client";
import { PasswordField } from "@/components/PasswordField";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await apiJson("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      router.push("/login?reset=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <p className="text-sm text-muted-foreground">
        Invalid reset link.{" "}
        <Link href="/forgot-password" className="font-medium text-accent hover:underline">
          Request a new one
        </Link>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <p className="alert-error">{error}</p> : null}
      <PasswordField
        id="password"
        label="New password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        minLength={8}
        placeholder="Min. 8 characters"
      />
      <PasswordField
        id="confirm"
        label="Confirm new password"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        minLength={8}
        placeholder="Repeat your new password"
      />
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Updating…" : "Set new password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Set new password"
      subtitle="Choose a strong password for your account."
    >
          <Suspense fallback={<div className="space-y-3"><div className="skeleton-bar" /><div className="skeleton-bar" /></div>}>
            <ResetPasswordForm />
          </Suspense>
          <p className="mt-4 text-sm text-muted-foreground">
            <Link href="/login" className="font-medium text-accent hover:underline">
              Back to login
            </Link>
          </p>
    </AuthLayout>
  );
}
