/** GET /api/ml - Get ML model metrics and stats */
import { NextRequest } from "next/server";
import { requireAuth, successResponse } from "@/lib/auth/api-helpers";
import { getModelMetrics } from "@/lib/ml/service";
import { FEATURE_NAMES, COLLEGE_PROGRAMS, TRACKS } from "@/lib/ml/training-data";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;

  const { metrics, model, meta } = await getModelMetrics();
  const datasetCount = await db.dataset.count();

  return successResponse({
    meta,
    metrics: metrics
      ? {
          accuracy: Math.round(metrics.accuracy * 1000) / 10,
          precision: Math.round(metrics.precision * 1000) / 10,
          recall: Math.round(metrics.recall * 1000) / 10,
          f1Score: Math.round(metrics.f1Score * 1000) / 10,
          confusionMatrix: metrics.confusionMatrix,
          support: metrics.support,
        }
      : null,
    features: FEATURE_NAMES,
    labels: model?.labels || [...COLLEGE_PROGRAMS],
    tracks: TRACKS,
    datasetCount,
    modelInfo: model
      ? {
          maxDepth: model.maxDepth,
          minSamplesSplit: model.minSamplesSplit,
          trainedAt: model.trainedAt,
          samples: model.samples,
        }
      : null,
  });
}
