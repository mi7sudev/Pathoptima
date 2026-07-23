/** GET /api/programs - List college programs */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { successResponse } from "@/lib/auth/api-helpers";
import { COLLEGE_PROGRAMS, PROGRAM_INFO } from "@/lib/ml/training-data";

export async function GET(req: NextRequest) {
  const programs = await db.collegeProgram.findMany({ orderBy: { name: "asc" } });
  const parsed = programs.map((p) => ({
    ...p,
    trackMatch: JSON.parse(p.trackMatch),
    careers: JSON.parse(p.careers),
  }));
  return successResponse({ programs: parsed, allPrograms: COLLEGE_PROGRAMS });
}
