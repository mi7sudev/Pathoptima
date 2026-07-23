/** GET/DELETE /api/transcripts/[id] - Get or delete a transcript */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse } from "@/lib/auth/api-helpers";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const { id } = await params;

  const transcript = await db.transcript.findUnique({ where: { id } });
  if (!transcript || transcript.userId !== result.ctx.user.userId) {
    return errorResponse("Transcript not found", 404);
  }
  return successResponse({ transcript });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const { id } = await params;

  const transcript = await db.transcript.findUnique({ where: { id } });
  if (!transcript || transcript.userId !== result.ctx.user.userId) {
    return errorResponse("Transcript not found", 404);
  }

  await db.transcript.delete({ where: { id } });
  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "DELETE_TRANSCRIPT", details: `Deleted ${transcript.fileName}` },
  });

  return successResponse({ deleted: true });
}
