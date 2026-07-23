/** POST /api/auth/register - Register a new student account */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, signToken } from "@/lib/auth/auth";
import { errorResponse, successResponse, parseBody } from "@/lib/auth/api-helpers";
import { z } from "zod";

const schema = z.object({
  fullname: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(req: NextRequest) {
  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message || "Invalid input");
  }
  const { fullname, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return errorResponse("Email already registered", 409);

  const user = await db.user.create({
    data: {
      fullname,
      email,
      password: hashPassword(password),
      role: "STUDENT",
    },
  });

  await db.notification.create({
    data: {
      userId: user.id,
      title: "Welcome to PathOptima!",
      message: "Complete your academic profile to receive personalized college program recommendations.",
    },
  });

  await db.activityLog.create({
    data: { userId: user.id, action: "REGISTER", details: `New student registered: ${email}` },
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
  }, 201);
}
