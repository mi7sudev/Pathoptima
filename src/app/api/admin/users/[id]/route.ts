/** PATCH/DELETE /api/admin/users/[id] - Update or delete a user */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;
  const { id } = await params;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const { fullname, email, role } = body as { fullname?: string; email?: string; role?: string };

  const user = await db.user.findUnique({ where: { id } });
  if (!user) return errorResponse("User not found", 404);

  const data: any = {};
  if (fullname) data.fullname = fullname;
  if (email) data.email = email;
  if (role && ["STUDENT", "ADMIN"].includes(role)) data.role = role;

  const updated = await db.user.update({ where: { id }, data });
  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "UPDATE_USER", details: `Updated user ${id}` },
  });
  return successResponse({ user: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;
  const { id } = await params;

  if (id === result.ctx.user.userId) return errorResponse("Cannot delete your own account", 400);

  const user = await db.user.findUnique({ where: { id } });
  if (!user) return errorResponse("User not found", 404);

  await db.user.delete({ where: { id } });
  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "DELETE_USER", details: `Deleted user ${user.email}` },
  });
  return successResponse({ deleted: true });
}
