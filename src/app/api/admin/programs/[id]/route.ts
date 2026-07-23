/** PATCH/DELETE /api/admin/programs/[id] - Update or delete a program */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;
  const { id } = await params;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const { name, description, trackMatch, careers } = body as any;

  const program = await db.collegeProgram.findUnique({ where: { id } });
  if (!program) return errorResponse("Program not found", 404);

  const updated = await db.collegeProgram.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(trackMatch && { trackMatch: JSON.stringify(trackMatch) }),
      ...(careers && { careers: JSON.stringify(careers) }),
    },
  });
  return successResponse({ program: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;
  const { id } = await params;

  await db.collegeProgram.delete({ where: { id } });
  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "DELETE_PROGRAM", details: `Deleted program ${id}` },
  });
  return successResponse({ deleted: true });
}
