import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, COOKIE_NAME, type JwtPayload } from "@/lib/auth/jwt";
import { isSessionActive } from "@/lib/auth/active-user";

/** The signed-in user for this request, or null. Cached per request (the shell and the page both ask). */
export const getSession = cache(async (): Promise<JwtPayload | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const session = await verifyToken(token);
    return (await isSessionActive(session)) ? session : null;
  } catch {
    return null;
  }
});

/**
 * Sends the browser to sign in again. Goes through the logout route so a cookie that is still signed
 * but no longer valid (rejected client, removed account) is cleared first; otherwise the sign-in page
 * would see the cookie and bounce straight back.
 */
export function redirectToSignIn(next?: string): never {
  const qs = next ? `?next=${encodeURIComponent(next)}` : "";
  redirect(`/api/auth/logout${qs}`);
}
