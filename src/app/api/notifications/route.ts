/** GET/PATCH /api/notifications - List or mark notifications read */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const notifications = await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = await db.notification.count({ where: { userId, read: false } });
  return successResponse({ notifications, unread });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const { id, all } = body as { id?: string; all?: boolean };

  if (all) {
    await db.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
  } else if (id) {
    await db.notification.updateMany({ where: { id, userId }, data: { read: true } });
  } else {
    return errorResponse("Provide id or all=true");
  }

  return successResponse({ updated: true });
}
