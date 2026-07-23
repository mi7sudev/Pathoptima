/** GET/PUT /api/academic - Get or update academic record */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";
import { z } from "zod";

const academicSchema = z.object({
  english: z.number().min(60).max(100).optional(),
  math: z.number().min(60).max(100).optional(),
  science: z.number().min(60).max(100).optional(),
  filipino: z.number().min(60).max(100).optional(),
  ict: z.number().min(60).max(100).optional(),
  specializedSubjects: z.number().min(60).max(100).optional(),
});

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const academic = await db.academicRecord.findUnique({ where: { userId } });
  return successResponse({ academic });
}

export async function PUT(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = academicSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid input");

  const data = parsed.data;
  const academic = await db.academicRecord.upsert({
    where: { userId },
    create: { userId, ...data },
    update: { ...data },
  });

  await db.activityLog.create({
    data: { userId, action: "UPDATE_ACADEMIC", details: "Academic record updated" },
  });

  return successResponse({ academic });
}
