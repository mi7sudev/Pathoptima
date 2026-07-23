/** GET/POST /api/survey - List or submit survey responses */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, successResponse, errorResponse, parseBody } from "@/lib/auth/api-helpers";
import { z } from "zod";

export const SURVEY_QUESTIONS = [
  { id: "q1", question: "The recommended program aligns with my personal interests and career goals.", category: "Perceived Alignment" },
  { id: "q2", question: "The recommendation accurately reflects my academic strengths.", category: "Perceived Alignment" },
  { id: "q3", question: "I feel confident about my academic abilities for the recommended program.", category: "Academic Confidence" },
  { id: "q4", question: "My SHS track prepared me well for this program.", category: "Academic Confidence" },
  { id: "q5", question: "I am satisfied with the recommendation I received from PathOptima.", category: "Decision Satisfaction" },
  { id: "q6", question: "The recommendation explanation was clear and helpful.", category: "Decision Satisfaction" },
  { id: "q7", question: "I was aware of the recommended program before using PathOptima.", category: "Awareness" },
  { id: "q8", question: "I now understand more career options available to me.", category: "Awareness" },
] as const;

const responseSchema = z.object({
  responses: z.array(
    z.object({
      question: z.string(),
      answer: z.enum(["Strongly Agree", "Agree", "Disagree", "Strongly Disagree"]),
      category: z.string(),
    })
  ),
});

export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const responses = await db.surveyResponse.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return successResponse({ responses, questions: SURVEY_QUESTIONS });
}

export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if (!result.ok) return result.res;
  const userId = result.ctx.user.userId;

  const body = await parseBody(req);
  if (!body) return errorResponse("Invalid JSON body");
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid input");

  // Clear previous responses for this user (one active survey)
  await db.surveyResponse.deleteMany({ where: { userId } });

  await db.surveyResponse.createMany({
    data: parsed.data.responses.map((r) => ({
      userId,
      question: r.question,
      answer: r.answer,
      category: r.category,
    })),
  });

  await db.notification.create({
    data: {
      userId,
      title: "Survey Submitted",
      message: "Thank you for completing the feedback survey!",
    },
  });

  await db.activityLog.create({
    data: { userId, action: "SUBMIT_SURVEY", details: `Submitted ${parsed.data.responses.length} responses` },
  });

  return successResponse({ submitted: true, count: parsed.data.responses.length }, 201);
}
