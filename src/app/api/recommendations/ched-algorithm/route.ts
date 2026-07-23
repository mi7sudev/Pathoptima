/**
 * GET /api/recommendations/ched-algorithm?program=<program name>
 *
 * Runs the formal CHED-derived 5-stage algorithm for the authenticated
 * student against a given college program, using the student's saved
 * academic record + custom subjects. Returns the full per-stage
 * breakdown with CMO references.
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse } from "@/lib/auth/api-helpers";
import { runChedAlgorithm, type PredictionInput } from "@/lib/ml/ched-algorithm";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const program = req.nextUrl.searchParams.get("program")?.trim();
  if (!program) {
    return errorResponse("Missing 'program' query parameter.");
  }

  // Load the student's profile + academic record + custom subjects
  const [profile, academic, customSubjects] = await Promise.all([
    db.studentProfile.findUnique({ where: { userId } }),
    db.academicRecord.findUnique({ where: { userId } }),
    db.customSubject.findMany({
      where: { userId },
      orderBy: { order: "asc" },
    }),
  ]);

  if (!profile?.track) {
    return errorResponse("Student profile track is not set. Please complete your profile first.");
  }
  if (
    !academic ||
    academic.english == null ||
    academic.math == null ||
    academic.science == null ||
    academic.filipino == null ||
    academic.ict == null ||
    academic.specializedSubjects == null
  ) {
    return errorResponse("Academic record is incomplete. Please enter all subject grades first.");
  }

  // Compute GWA as the average of the 6 core subjects (same logic as the
  // recommendations page uses on the client).
  const grades = [
    academic.english,
    academic.math,
    academic.science,
    academic.filipino,
    academic.ict,
    academic.specializedSubjects,
  ];
  const gwa = grades.reduce((a, b) => a + b, 0) / grades.length;

  const input: PredictionInput = {
    track: profile.track,
    gwa,
    english: academic.english,
    math: academic.math,
    science: academic.science,
    filipino: academic.filipino,
    ict: academic.ict,
    specializedSubjects: academic.specializedSubjects,
    customSubjects: customSubjects.map((s) => ({ name: s.name, grade: s.grade })),
  };

  const algorithmResult = runChedAlgorithm(input, program);
  return successResponse({
    program,
    input: {
      track: input.track,
      gwa: Math.round(gwa * 100) / 100,
      english: input.english,
      math: input.math,
      science: input.science,
      filipino: input.filipino,
      ict: input.ict,
      specializedSubjects: input.specializedSubjects,
      customSubjects: input.customSubjects,
    },
    algorithm: algorithmResult,
  });
}
