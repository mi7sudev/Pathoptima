/** GET/POST /api/admin/programs - List or create college programs */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const programs = await db.collegeProgram.findMany({ orderBy: { name: "asc" } });
  const parsed = programs.map((p) => ({
    ...p,
    trackMatch: JSON.parse(p.trackMatch),
    careers: JSON.parse(p.careers),
  }));
  return successResponse({ programs: parsed });
}

export async function POST(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const { name, description, trackMatch, careers } = body as {
    name: string; description?: string; trackMatch: string[]; careers: string[];
  };
  if (!name) return errorResponse("Name is required");

  const existing = await db.collegeProgram.findUnique({ where: { name } });
  if (existing) return errorResponse("Program already exists", 409);

  const program = await db.collegeProgram.create({
    data: {
      name,
      description: description || "",
      trackMatch: JSON.stringify(trackMatch || []),
      careers: JSON.stringify(careers || []),
    },
  });

  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "CREATE_PROGRAM", details: `Created program: ${name}` },
  });

  return successResponse({ program }, 201);
}
