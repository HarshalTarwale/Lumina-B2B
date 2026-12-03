import type { NextRequest } from "next/server";
import { UserRole, UserStatus } from "@prisma/client";
import { ZodError } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/api";
import { jsonError, jsonOk } from "@/lib/http";
import { connectionErrorResponse } from "@/lib/prisma-errors";
import { AppError } from "@/server/errors";
import { portalBaseUrl, sendAccountApprovedEmail } from "@/lib/email";
import { notifyInBackground } from "@/server/services/notification.service";
import { clientPricingSchema } from "@/server/validation/schemas";
import { applyClientPricing } from "@/server/services/client-pricing.service";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: Ctx) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;

    let raw: unknown = {};
    try {
      raw = await request.json();
    } catch {
      // empty body is fine
    }
    const body = clientPricingSchema.parse(raw ?? {});

    const before = await prisma.user.findFirst({ where: { id, role: UserRole.CUSTOMER }, select: { status: true } });
    if (!before) {
      return jsonError("Customer not found", 404);
    }
    await prisma.user.update({
      where: { id },
      data: { status: UserStatus.APPROVED, approved: true },
    });
    // Only touch pricing the admin actually sent: re-approving a client must not wipe their discount.
    await applyClientPricing(id, {
      discount: body.discount,
      overrides: body.overrides?.length ? body.overrides : undefined,
      blockedProductIds: body.blockedProductIds?.length ? body.blockedProductIds : undefined,
    });

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, status: true, approved: true, pricingDiscount: true },
    });

    // Welcome email only when the account actually becomes active (not on a repeat click).
    if (user && before.status !== UserStatus.APPROVED) {
      const loginUrl = `${portalBaseUrl(request.nextUrl.origin)}/login`;
      notifyInBackground("account approved", () => sendAccountApprovedEmail(user.email, user.name, loginUrl));
    }

    return jsonOk({ user });
  } catch (e) {
    if (e instanceof ZodError) {
      return jsonError("Validation failed", 400, e.flatten());
    }
    if (e instanceof AppError) {
      return jsonError(e.message, e.statusCode);
    }
    const conn = connectionErrorResponse(e);
    if (conn) {
      console.error(e);
      return jsonError(conn.message, conn.status);
    }
    console.error(e);
    return jsonError("Internal server error", 500);
  }
}
