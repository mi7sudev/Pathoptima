/** GET /api/auth/me - Get current user */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const user = result.ctx.user.dbUser;

  const profile = await db.studentProfile.findUnique({ where: { userId: user.id } });
  const academic = await db.academicRecord.findUnique({ where: { userId: user.id } });

  return successResponse({
    user: {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      profilePicture: user.profilePicture,
      createdAt: user.createdAt,
    },
    profile,
    academic,
  });
}
