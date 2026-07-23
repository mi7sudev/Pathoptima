/** GET / POST /api/student/interest-profile
 *  Manage the student's multi-dimensional interest profile (RIASEC +
 *  career goals + strengths + work values). Used by the evaluation
 *  wizard that appears before recommendation generation.
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  requireAuth,
  successResponse,
  errorResponse,
  parseBody,
} from "@/lib/auth/api-helpers";
import {
  serializeProfile,
  parseProfile,
  createEmptyProfile,
  type InterestProfile,
  type RiasecDimension,
  type StrengthDimension,
  type WorkValueId,
  type CareerClusterId,
} from "@/lib/ml/student-profile";
import { z } from "zod";

// Valid enum values for validation
const RIASEC_DIMS: RiasecDimension[] = ["R", "I", "A", "S", "E", "C"];
const STRENGTH_DIMS: StrengthDimension[] = [
  "analytical",
  "creative",
  "interpersonal",
  "technical",
  "leadership",
  "communication",
];
const WORK_VALUE_IDS: WorkValueId[] = [
  "income",
  "stability",
  "impact",
  "autonomy",
  "balance",
];
const CAREER_CLUSTER_IDS: CareerClusterId[] = [
  "tech",
  "business",
  "health",
  "education",
  "arts",
  "law",
  "engineering",
  "science",
];

const profileSchema = z.object({
  riasec: z
    .record(z.enum(RIASEC_DIMS as [string, ...string[]]), z.number().min(0).max(100))
    .refine((obj) => RIASEC_DIMS.every((d) => typeof obj[d] === "number"), {
      message: "All 6 RIASEC dimensions are required",
    }),
  careerGoals: z
    .array(z.enum(CAREER_CLUSTER_IDS as [string, ...string[]]))
    .min(1, "Select at least one career goal"),
  strengths: z
    .record(z.enum(STRENGTH_DIMS as [string, ...string[]]), z.number().min(1).max(10))
    .refine((obj) => STRENGTH_DIMS.every((d) => typeof obj[d] === "number"), {
      message: "All 6 strength dimensions are required",
    }),
  workValues: z
    .array(z.enum(WORK_VALUE_IDS as [string, ...string[]]))
    .min(1, "Select at least one work value"),
});

/** GET — load the current student's interest profile */
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const profile = await db.studentProfile.findUnique({ where: { userId } });
  if (!profile || !profile.interestProfile) {
    return successResponse({ profile: null, hasProfile: false });
  }

  const parsed = parseProfile(profile.interestProfile);
  return successResponse({
    profile: parsed,
    hasProfile: parsed !== null,
    completedAt: parsed?.completedAt || null,
  });
}

/** POST — save (create or update) the student's interest profile */
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message || "Invalid profile data"
    );
  }

  // Assemble the full profile with a fresh timestamp
  const profile: InterestProfile = {
    riasec: parsed.data.riasec as Record<RiasecDimension, number>,
    careerGoals: parsed.data.careerGoals as CareerClusterId[],
    strengths: parsed.data.strengths as Record<StrengthDimension, number>,
    workValues: parsed.data.workValues as WorkValueId[],
    completedAt: new Date().toISOString(),
  };

  // Upsert the profile into StudentProfile.interestProfile
  const existing = await db.studentProfile.findUnique({ where: { userId } });
  if (existing) {
    await db.studentProfile.update({
      where: { userId },
      data: { interestProfile: serializeProfile(profile) },
    });
  } else {
    await db.studentProfile.create({
      data: {
        userId,
        interestProfile: serializeProfile(profile),
      },
    });
  }

  // Log the activity
  await db.activityLog.create({
    data: {
      userId,
      action: "UPDATE_INTEREST_PROFILE",
      details: "Completed the multi-dimensional interest & aptitude evaluation",
    },
  });

  return successResponse({
    profile,
    hasProfile: true,
    message: "Interest profile saved successfully",
  });
}

/** DELETE — clear the student's interest profile */
export async function DELETE(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  await db.studentProfile.updateMany({
    where: { userId },
    data: { interestProfile: null },
  });

  return successResponse({ message: "Interest profile cleared" });
}

// Re-export for convenience
export { createEmptyProfile };
