/** GET /api/recommendations/[id] - Get single recommendation */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const { id } = await params;
  const userId = result.ctx.user.userId;

  const rec = await db.recommendationResult.findUnique({ where: { id } });
  if (!rec || rec.userId !== userId) return errorResponse("Recommendation not found", 404);

  const parsed = {
    ...rec,
    decisionPath: JSON.parse(rec.decisionPath),
    strengths: JSON.parse(rec.strengths),
    weaknesses: JSON.parse(rec.weaknesses),
    careers: JSON.parse(rec.careers),
    topPrograms: JSON.parse(rec.topPrograms),
  };

  return successResponse({ recommendation: parsed });
}
