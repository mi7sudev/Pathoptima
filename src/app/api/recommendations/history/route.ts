/** GET /api/recommendations/history - List recommendation history */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const recommendations = await db.recommendationResult.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const parsed = recommendations.map((r) => ({
    ...r,
    decisionPath: JSON.parse(r.decisionPath),
    strengths: JSON.parse(r.strengths),
    weaknesses: JSON.parse(r.weaknesses),
    careers: JSON.parse(r.careers),
    topPrograms: JSON.parse(r.topPrograms),
    fullData: r.fullData ? JSON.parse(r.fullData) : null,
  }));

  return successResponse({ recommendations: parsed });
}
