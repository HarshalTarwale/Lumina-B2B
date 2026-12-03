import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME } from "@/lib/auth/jwt";
import { safeNextPath } from "@/lib/safe-next-path";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}

/** Clears the session cookie and opens the sign-in page (used when a session is no longer valid). */
export async function GET(request: NextRequest) {
  const login = new URL("/login", request.url);
  const next = safeNextPath(request.nextUrl.searchParams.get("next"));
  if (next) login.searchParams.set("next", next);
  const res = NextResponse.redirect(login);
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
