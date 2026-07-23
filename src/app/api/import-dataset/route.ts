/** POST /api/import-dataset - Import dataset from CSV (admin) */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole, successResponse, errorResponse } from "@/lib/auth/api-helpers";
import { TRACKS, COLLEGE_PROGRAMS } from "@/lib/ml/training-data";

/** Parse CSV content into rows. Supports quoted fields. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        cur.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        cur.push(field);
        field = "";
        if (cur.some((f) => f.trim() !== "")) rows.push(cur);
        cur = [];
      } else {
        field += c;
      }
    }
  }
  if (field !== "" || cur.length > 0) {
    cur.push(field);
    if (cur.some((f) => f.trim() !== "")) rows.push(cur);
  }
  return rows;
}

export async function POST(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const replace = formData.get("replace") === "true";

  if (!file) return errorResponse("No file provided");

  const text = await file.text();
  const rows = parseCSV(text);
  if (rows.length < 2) return errorResponse("CSV must have a header row and at least one data row");

  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  const expected = ["track", "gwa", "english", "math", "science", "filipino", "ict", "specialized_subjects", "college_program"];
  // Find indices
  const idx: Record<string, number> = {};
  for (const e of expected) {
    const i = header.findIndex((h) => h === e || h.includes(e.replace("college_program", "program").replace("specialized_subjects", "specialized")));
    if (i === -1) return errorResponse(`Missing column: ${e}`);
    idx[e] = i;
  }

  if (replace) {
    await db.dataset.deleteMany({});
  }

  let inserted = 0;
  let errors = 0;
  const dataRows = rows.slice(1);
  for (const row of dataRows) {
    try {
      const track = (row[idx.track] || "").trim().toUpperCase();
      const gwa = parseFloat(row[idx.gwa]);
      const english = parseFloat(row[idx.english]);
      const math = parseFloat(row[idx.math]);
      const science = parseFloat(row[idx.science]);
      const filipino = parseFloat(row[idx.filipino]);
      const ict = parseFloat(row[idx.ict]);
      const specialized = parseFloat(row[idx.specialized_subjects]);
      const program = (row[idx.college_program] || "").trim();

      if (!TRACKS.includes(track as any)) { errors++; continue; }
      if (isNaN(gwa) || isNaN(math) || isNaN(english)) { errors++; continue; }
      if (!program) { errors++; continue; }

      await db.dataset.create({
        data: {
          track,
          gwa, english, math, science, filipino, ict,
          specializedSubjects: isNaN(specialized) ? gwa : specialized,
          collegeProgram: program,
        },
      });
      inserted++;
    } catch {
      errors++;
    }
  }

  await db.activityLog.create({
    data: { userId: result.ctx.user.userId, action: "IMPORT_DATASET", details: `Imported ${inserted} rows (${errors} errors)` },
  });

  return successResponse({ imported: inserted, errors, total: dataRows.length }, 201);
}

/** Also support generating a sample CSV template */
export async function GET(req: NextRequest) {
  const result = await requireRole(req, "ADMIN");
  if (!result.ok) return result.res;

  const csv = [
    "track,gwa,english,math,science,filipino,ict,specialized_subjects,college_program",
    "STEM,91.5,90,93,92,88,95,91,BS Computer Science",
    "ABM,88.0,86,85,84,87,82,89,BS Accountancy",
    "HUMSS,89.5,94,82,83,93,80,92,AB Communication",
    "TVL,87.0,84,82,83,84,93,90,BS Information Technology",
  ].join("\n");

  return NextResponse.json({ csv });
}
