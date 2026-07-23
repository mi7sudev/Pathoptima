/** POST /api/auth/login - Login user */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, signToken } from "@/lib/auth/auth";
import { errorResponse, successResponse, parseBody } from "@/lib/auth/api-helpers";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message || "Invalid input");
  }
  const { email, password } = parsed.data;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return errorResponse("Invalid email or password", 401);

  const valid = verifyPassword(password, user.password);
  if (!valid) return errorResponse("Invalid email or password", 401);

  await db.activityLog.create({
    data: { userId: user.id, action: "LOGIN", details: `User logged in: ${email}` },
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    fullname: user.fullname,
  });

  return successResponse({
    token,
    user: {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      profilePicture: user.profilePicture,
    },
  });
}
