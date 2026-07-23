/** GET /api/admin/dataset - List dataset with pagination */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse } from "@/lib/auth/api-helpers";
import { TRACKS, TRACK_ENCODING } from "@/lib/ml/training-data";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "20");
  const track = searchParams.get("track");
  const program = searchParams.get("program");

  const where: any = {};
  if (track) where.track = track;
  if (program) where.collegeProgram = { contains: program };

  const [rows, total] = await Promise.all([
    db.dataset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.dataset.count({ where }),
  ]);

  // Track distribution
  const trackDistribution = await db.dataset.groupBy({
    by: ["track"],
    _count: true,
  });

  const programDistribution = await db.dataset.groupBy({
    by: ["collegeProgram"],
    _count: true,
    orderBy: { _count: { collegeProgram: "desc" } },
  });

  return successResponse({
    rows,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    trackDistribution,
    programDistribution: programDistribution.slice(0, 20),
    tracks: TRACKS,
  });
}

/** DELETE /api/admin/dataset - Clear entire dataset */
export async function DELETE(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  await db.dataset.deleteMany({});
  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "CLEAR_DATASET", details: "Cleared entire dataset" },
  });
  return successResponse({ cleared: true });
}
