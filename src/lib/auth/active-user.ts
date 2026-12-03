import { prisma } from "@/lib/db";
import type { JwtPayload } from "@/lib/auth/jwt";

/**
 * A signed session cookie stays valid for 7 days, so on its own it cannot be revoked.
 * This checks the account behind it is still allowed in: it still exists, still has the same role,
 * and (for trade customers) is still approved. Rejecting or removing a client therefore signs them
 * out on their next request instead of when the cookie expires.
 */
export async function isSessionActive(session: JwtPayload): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { role: true, status: true },
  });
  if (!user || user.role !== session.role) return false;
  return user.role === "ADMIN" || user.status === "APPROVED";
}
