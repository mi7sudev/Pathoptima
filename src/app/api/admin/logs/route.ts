/** GET /api/admin/logs - Activity logs */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "100");
  const action = searchParams.get("action");

  const where: any = {};
  if (action) where.action = { contains: action };

  const logs = await db.activityLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { select: { fullname: true, email: true } } },
  });

  return successResponse({ logs });
}
