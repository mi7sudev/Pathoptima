/** POST /api/recommendations/generate - Generate AI recommendation */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";
import { generateRecommendation, ensureModel, type PredictionInput } from "@/lib/ml/service";
import { parseProfile, type InterestProfile } from "@/lib/ml/student-profile";
import { z } from "zod";

const inputSchema = z.object({
  track: z.enum(["STEM", "ABM", "HUMSS", "TVL", "GAS"]),
  gwa: z.number().min(60).max(100),
  english: z.number().min(60).max(100),
  math: z.number().min(60).max(100),
  science: z.number().min(60).max(100),
  filipino: z.number().min(60).max(100),
  ict: z.number().min(60).max(100),
  specializedSubjects: z.number().min(60).max(100),
  customSubjects: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        grade: z.number().min(60).max(100),
      })
    )
    .optional(),
  // The interest profile can be passed from the client, OR loaded from
  // the DB below. Client-passed takes precedence.
  interestProfile: z.any().optional(),
  save: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid input");

  // Ensure model is ready
  await ensureModel();

  const { save, customSubjects, interestProfile, ...input } = parsed.data;

  // Prefer client-supplied custom subjects; otherwise load from DB (source of truth)
  let resolvedCustom = customSubjects;
  if (!resolvedCustom || resolvedCustom.length === 0) {
    const dbCustom = await db.customSubject.findMany({
      where: { userId },
      orderBy: { order: "asc" },
    });
    resolvedCustom = dbCustom.map((s) => ({ name: s.name, grade: s.grade }));
  }

  // Resolve the interest profile: client-passed takes precedence,
  // otherwise load from the student's saved profile in the DB.
  let resolvedProfile: InterestProfile | null = null;
  if (interestProfile && typeof interestProfile === "object" && interestProfile.riasec) {
    resolvedProfile = interestProfile as InterestProfile;
  } else {
    const profileRow = await db.studentProfile.findUnique({ where: { userId } });
    if (profileRow?.interestProfile) {
      resolvedProfile = parseProfile(profileRow.interestProfile);
    }
  }

  const recommendation = await generateRecommendation({
    ...input,
    customSubjects: resolvedCustom,
    interestProfile: resolvedProfile,
  } as PredictionInput);

  // Save to history
  if (save) {
    const saved = await db.recommendationResult.create({
      data: {
        userId,
        recommendedProgram: recommendation.program,
        confidence: recommendation.confidence,
        decisionPath: JSON.stringify(recommendation.decisionPath),
        explanation: recommendation.explanation,
        strengths: JSON.stringify(recommendation.strengths),
        weaknesses: JSON.stringify(recommendation.weaknesses),
        matchingTrack: recommendation.matchingTrack,
        careers: JSON.stringify(recommendation.careers),
        topPrograms: JSON.stringify(recommendation.topPrograms),
        fullData: JSON.stringify(recommendation),
      },
    });

    await db.notification.create({
      data: {
        userId,
        title: "Recommendation Generated",
        message: `Your recommendation for ${recommendation.program} (${recommendation.confidence}% confidence) is ready.`,
      },
    });

    await db.activityLog.create({
      data: { userId, action: "GENERATE_RECOMMENDATION", details: `Recommended: ${recommendation.program}` },
    });

    return successResponse({ recommendation, id: saved.id });
  }

  return successResponse({ recommendation });
}
