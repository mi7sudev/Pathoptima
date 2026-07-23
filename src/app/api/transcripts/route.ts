/** GET/POST /api/transcripts - List or upload transcripts */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse } from "@/lib/auth/api-helpers";
import { randomId } from "@/lib/auth/auth";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const transcripts = await db.transcript.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return successResponse({ transcripts });
}

export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const fileType = (formData.get("fileType") as string) || "PDF";

  if (!file) return errorResponse("No file provided");

  // Validate file
  const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) return errorResponse("File too large (max 10MB)");

  const uploadDir = path.join(process.cwd(), "upload", "transcripts");
  if (!existsSync(uploadDir)) await mkdir(uploadDir, { recursive: true });

  const ext = file.name.split(".").pop() || "bin";
  const fileName = `${randomId(8)}.${ext}`;
  const filePath = path.join(uploadDir, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const transcript = await db.transcript.create({
    data: {
      userId,
      fileName: file.name,
      fileType: fileType.toUpperCase(),
      filePath: `/upload/transcripts/${fileName}`,
      status: "EXTRACTED",
      // Mock extraction: in production this would call an OCR service
      extracted: JSON.stringify({
        track: "STEM",
        gwa: 90.5,
        english: 90,
        math: 93,
        science: 92,
        filipino: 88,
        ict: 95,
        specializedSubjects: 91,
        note: "Auto-extracted from uploaded transcript",
      }),
    },
  });

  await db.activityLog.create({
    data: { userId, action: "UPLOAD_TRANSCRIPT", details: `Uploaded ${file.name}` },
  });

  return successResponse({ transcript }, 201);
}
