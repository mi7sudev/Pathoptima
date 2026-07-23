/**
 * API Helpers - auth context, response utils, role guards
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { extractToken, verifyToken, type JWTPayload } from "./auth";

export type ApiContext = {
  user: JWTPayload & { dbUser?: any };
  isAuthed: boolean;
};

/** Get the authenticated user from a request */
export async function getAuthContext(req: NextRequest): Promise<ApiContext> {
  const authHeader = req.headers.get("authorization");
  const token = extractToken(authHeader);
  if (!token) return { user: null as any, isAuthed: false };
  const payload = verifyToken(token);
  if (!payload) return { user: null as any, isAuthed: false };

  // Optionally fetch the db user for freshest data
  const dbUser = await db.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, fullname: true, role: true, profilePicture: true },
  });
  if (!dbUser) return { user: null as any, isAuthed: false };

  return {
    user: { ...payload, dbUser },
    isAuthed: true,
  };
}

/** Require authentication - returns user or 401 */
export async function requireAuth(req: NextRequest): Promise<{ ok: true; ctx: ApiContext } | { ok: false; res: NextResponse }> {
  const ctx = await getAuthContext(req);
  if (!ctx.isAuthed) {
    return {
      ok: false,
      res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { ok: true, ctx };
}

/** Require a specific role */
export async function requireRole(
  req: NextRequest,
  role: string
): Promise<{ ok: true; ctx: ApiContext } | { ok: false; res: NextResponse }> {
  const result = await requireAuth(req);
  if (!result.ok) return result;
  if (result.ctx.user.role !== role) {
    return {
      ok: false,
      res: NextResponse.json({ error: "Forbidden: insufficient role" }, { status: 403 }),
    };
  }
  return result;
}

/** Standard error response */
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Standard success response */
export function successResponse(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

/** Parse JSON body safely */
export async function parseBody<T = any>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
