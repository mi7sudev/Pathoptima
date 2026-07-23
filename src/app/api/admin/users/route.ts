/** GET /api/admin/users - List all users */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const search = searchParams.get("search");

  const where: any = {};
  if (role) where.role = role;
  if (search) {
    where.OR = [
      { fullname: { contains: search } },
      { email: { contains: search } },
    ];
  }

  const users = await db.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fullname: true,
      email: true,
      role: true,
      profilePicture: true,
      createdAt: true,
      profile: true,
      academic: true,
      _count: { select: { recommendations: true, surveys: true, transcripts: true } },
    },
  });

  return successResponse({ users });
}
