/** GET /api/admin/reports - Export reports as CSV */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/api-helpers";

function toCSV(rows: any[], columns?: string[]): string {
  if (rows.length === 0) return "";
  const cols = columns || Object.keys(rows[0]);
  const header = cols.join(",");
  const lines = rows.map((r) =>
    cols
      .map((c) => {
        const v = r[c];
        if (v === null || v === undefined) return "";
        const s = typeof v === "object" ? JSON.stringify(v) : String(v);
        if (s.includes(",") || s.includes('"') || s.includes("\n")) {
          return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
      })
      .join(",")
  );
  return [header, ...lines].join("\n");
}

export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "users";

  let csv = "";
  let filename = `${type}-report.csv`;

  if (type === "users") {
    const users = await db.user.findMany({
      select: {
        id: true, fullname: true, email: true, role: true, createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    csv = toCSV(users);
  } else if (type === "students") {
    const students = await db.user.findMany({
      where: { role: "STUDENT" },
      select: {
        id: true, fullname: true, email: true, createdAt: true,
        profile: { select: { school: true, track: true, gwa: true, gender: true, age: true, graduationYear: true } },
        academic: { select: { english: true, math: true, science: true, filipino: true, ict: true, specializedSubjects: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    const flat = students.map((s) => ({
      id: s.id, fullname: s.fullname, email: s.email,
      school: s.profile?.school || "", track: s.profile?.track || "", gwa: s.profile?.gwa || "",
      gender: s.profile?.gender || "", age: s.profile?.age || "", graduationYear: s.profile?.graduationYear || "",
      english: s.academic?.english || "", math: s.academic?.math || "", science: s.academic?.science || "",
      filipino: s.academic?.filipino || "", ict: s.academic?.ict || "", specializedSubjects: s.academic?.specializedSubjects || "",
      createdAt: s.createdAt,
    }));
    csv = toCSV(flat);
  } else if (type === "recommendations") {
    const recs = await db.recommendationResult.findMany({
      select: {
        id: true, userId: true, recommendedProgram: true, confidence: true, matchingTrack: true, createdAt: true,
        user: { select: { fullname: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    const flat = recs.map((r) => ({
      id: r.id, student: r.user?.fullname || "", email: r.user?.email || "",
      recommendedProgram: r.recommendedProgram, confidence: r.confidence, matchingTrack: r.matchingTrack,
      createdAt: r.createdAt,
    }));
    csv = toCSV(flat);
  } else if (type === "surveys") {
    const surveys = await db.surveyResponse.findMany({
      select: { id: true, question: true, answer: true, category: true, createdAt: true,
        user: { select: { fullname: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
    const flat = surveys.map((s) => ({
      id: s.id, student: s.user?.fullname || "", email: s.user?.email || "",
      category: s.category, question: s.question, answer: s.answer, createdAt: s.createdAt,
    }));
    csv = toCSV(flat);
  } else if (type === "dataset") {
    const rows = await db.dataset.findMany({
      select: { id: true, track: true, gwa: true, english: true, math: true, science: true, filipino: true, ict: true, specializedSubjects: true, collegeProgram: true },
    });
    csv = toCSV(rows.map((r) => ({
      track: r.track, gwa: r.gwa, english: r.english, math: r.math, science: r.science,
      filipino: r.filipino, ict: r.ict, specialized_subjects: r.specializedSubjects, college_program: r.collegeProgram,
    })));
    filename = "dataset.csv";
  } else if (type === "ml") {
    const meta = await db.mLModelMeta.findMany({ orderBy: { version: "desc" } });
    const flat = meta.map((m) => ({
      version: m.version, accuracy: Math.round(m.accuracy * 1000) / 10,
      precision: Math.round(m.precision * 1000) / 10, recall: Math.round(m.recall * 1000) / 10,
      f1Score: Math.round(m.f1Score * 1000) / 10, samples: m.samples, trainedAt: m.trainedAt,
    }));
    csv = toCSV(flat);
    filename = "ml-stats.csv";
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
