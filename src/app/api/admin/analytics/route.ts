/** GET /api/admin/analytics - Dashboard analytics for admin */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const [
    totalUsers,
    totalStudents,
    totalAdmins,
    totalRecommendations,
    totalSurveys,
    totalTranscripts,
    totalDataset,
    totalPrograms,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "STUDENT" } }),
    db.user.count({ where: { role: "ADMIN" } }),
    db.recommendationResult.count(),
    db.surveyResponse.count(),
    db.transcript.count(),
    db.dataset.count(),
    db.collegeProgram.count(),
  ]);

  // Students per track
  const trackStats = await db.studentProfile.groupBy({
    by: ["track"],
    _count: true,
  });

  // Recommendation distribution (top programs)
  const programDist = await db.recommendationResult.groupBy({
    by: ["recommendedProgram"],
    _count: true,
    orderBy: { _count: { recommendedProgram: "desc" } },
    take: 10,
  });

  // Average GWA
  const gwaAgg = await db.studentProfile.aggregate({ _avg: { gwa: true } });

  // Recent users (last 7 days growth)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentUsers = await db.user.count({ where: { createdAt: { gte: sevenDaysAgo } } });

  // User growth by day (last 14 days)
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const recentUserList = await db.user.findMany({
    where: { createdAt: { gte: fourteenDaysAgo } },
    select: { createdAt: true, role: true },
  });
  const growthByDay: Record<string, { students: number; admins: number }> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    growthByDay[key] = { students: 0, admins: 0 };
  }
  for (const u of recentUserList) {
    const key = u.createdAt.toISOString().slice(0, 10);
    if (growthByDay[key]) {
      if (u.role === "STUDENT") growthByDay[key].students++;
      else growthByDay[key].admins++;
    }
  }

  // Survey analytics
  const surveyResponses = await db.surveyResponse.findMany({
    select: { category: true, answer: true },
  });
  const surveyAnalytics: Record<string, Record<string, number>> = {};
  for (const r of surveyResponses) {
    if (!surveyAnalytics[r.category]) surveyAnalytics[r.category] = {};
    surveyAnalytics[r.category][r.answer] = (surveyAnalytics[r.category][r.answer] || 0) + 1;
  }

  // Track distribution in dataset
  const datasetTrackDist = await db.dataset.groupBy({
    by: ["track"],
    _count: true,
  });

  // Program distribution in dataset (top 10)
  const datasetProgramDist = await db.dataset.groupBy({
    by: ["collegeProgram"],
    _count: true,
    orderBy: { _count: { collegeProgram: "desc" } },
    take: 10,
  });

  // Latest model metrics
  const latestModel = await db.mLModelMeta.findFirst({ orderBy: { version: "desc" } });

  return successResponse({
    totals: {
      users: totalUsers,
      students: totalStudents,
      admins: totalAdmins,
      recommendations: totalRecommendations,
      surveys: totalSurveys,
      transcripts: totalTranscripts,
      dataset: totalDataset,
      programs: totalPrograms,
      recentUsers,
      avgGWA: gwaAgg._avg.gwa ? Math.round(gwaAgg._avg.gwa * 100) / 100 : 0,
    },
    trackStats,
    programDistribution: programDist,
    datasetTrackDist,
    datasetProgramDist,
    growthByDay: Object.entries(growthByDay).map(([date, counts]) => ({ date, ...counts })),
    surveyAnalytics,
    latestModel: latestModel
      ? {
          version: latestModel.version,
          accuracy: Math.round(latestModel.accuracy * 1000) / 10,
          precision: Math.round(latestModel.precision * 1000) / 10,
          recall: Math.round(latestModel.recall * 1000) / 10,
          f1Score: Math.round(latestModel.f1Score * 1000) / 10,
          samples: latestModel.samples,
          trainedAt: latestModel.trainedAt,
        }
      : null,
  });
}
