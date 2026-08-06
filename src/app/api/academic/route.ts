/** GET/PUT /api/academic - Get or update academic record (core + custom subjects) */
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
  customSubjects: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        grade: z.number().min(60).max(100),
      })
    )
    .optional(),
});

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const academic = await db.academicRecord.findUnique({ where: { userId } });
  const customSubjects = await db.customSubject.findMany({
    where: { userId },
    orderBy: { order: "asc" },
  });
  return successResponse({
    academic,
    customSubjects: customSubjects.map((s) => ({
      id: s.id,
      name: s.name,
      grade: s.grade,
      order: s.order,
    })),
  });
}

export async function PUT(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = academicSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid input");

  const { customSubjects, ...coreData } = parsed.data;

  // Upsert core academic record
  const academic = await db.academicRecord.upsert({
    where: { userId },
    create: { userId, ...coreData },
    update: { ...coreData },
  });

  // Replace custom subjects atomically (delete + recreate in order)
  if (customSubjects !== undefined) {
    await db.customSubject.deleteMany({ where: { userId } });
    if (customSubjects.length > 0) {
      await db.customSubject.createMany({
        data: customSubjects.map((s, i) => ({
          userId,
          name: s.name.trim(),
          grade: s.grade,
          order: i,
        })),
      });
    }
  }

  const refreshed = await db.customSubject.findMany({
    where: { userId },
    orderBy: { order: "asc" },
  });

  await db.activityLog.create({
    data: { userId, action: "UPDATE_ACADEMIC", details: "Academic record updated" },
  });

  return successResponse({
    academic,
    customSubjects: refreshed.map((s) => ({
      id: s.id,
      name: s.name,
      grade: s.grade,
      order: s.order,
    })),
  });
}
