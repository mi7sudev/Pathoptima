/** GET/PUT /api/profile - Get or update student profile */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";
import { z } from "zod";

const profileSchema = z.object({
  school: z.string().optional(),
  track: z.enum(["STEM", "ABM", "HUMSS", "TVL", "GAS"]).optional(),
  gwa: z.number().min(60).max(100).optional(),
  gender: z.string().optional(),
  age: z.number().min(15).max(60).optional(),
  graduationYear: z.number().min(2000).max(2030).optional(),
});

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const profile = await db.studentProfile.findUnique({ where: { userId } });
  return successResponse({ profile });
}

export async function PUT(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid input");

  const data = parsed.data;
  const profile = await db.studentProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: { ...data },
  });

  await db.activityLog.create({
    data: { userId, action: "UPDATE_PROFILE", details: "Student profile updated" },
  });

  return successResponse({ profile });
}
