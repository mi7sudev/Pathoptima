/** GET /api/admin/students - List students with profile/academic info */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const { searchParams } = new URL(req.url);
  const track = searchParams.get("track");

  const where: any = { role: "STUDENT" };
  if (track) where.profile = { track };

  const students = await db.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fullname: true,
      email: true,
      createdAt: true,
      profile: true,
      academic: true,
      _count: { select: { recommendations: true, surveys: true, transcripts: true } },
    },
  });

  return successResponse({ students });
}
