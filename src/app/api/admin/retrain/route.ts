/** POST /api/admin/retrain - Retrain the ML model */
import { NextRequest } from "next/server";
import { requireRole, successResponse, errorResponse } from "@/lib/auth/api-helpers";
import { retrainModel, getModelMetrics } from "@/lib/ml/service";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  try {
    await retrainModel();
    const { metrics, meta } = await getModelMetrics();

    await db.activityLog.create({
      data: {
        userId: result.ctx.user.userId,
        action: "RETRAIN_MODEL",
        details: `Model retrained - accuracy: ${((metrics?.accuracy || 0) * 100).toFixed(1)}%`,
      },
    });

    return successResponse({
      success: true,
      metrics: metrics
        ? {
            accuracy: Math.round(metrics.accuracy * 1000) / 10,
            precision: Math.round(metrics.precision * 1000) / 10,
            recall: Math.round(metrics.recall * 1000) / 10,
            f1Score: Math.round(metrics.f1Score * 1000) / 10,
          }
        : null,
      meta,
    });
  } catch (e: any) {
    return errorResponse(`Retraining failed: ${e.message}`, 500);
  }
}
