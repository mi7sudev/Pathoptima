/**
 * POST /api/chat — PathOptima Guidance Assistant (streaming)
 *
 * Streams the LLM reply token-by-token as Server-Sent Events so the
 * assistant feels instantly responsive inside the floating chat widget.
 *
 * Uses the SAME AI service that powers the rest of PathOptima:
 * `z-ai-web-dev-sdk` (the project's built-in LLM SDK). The recommendation
 * engine itself runs on a local CHED-aligned Decision Tree model, but the
 * conversational assistant uses the z-ai-web-dev-sdk LLM — which is the
 * only AI service wired into this project. The system prompt strictly
 * scopes the assistant to PathOptima's own data (CHED catalog, SHS tracks,
 * recommendation methodology, platform usage) — no external knowledge.
 *
 * Backend-only: z-ai-web-dev-sdk is never imported on the client.
 *
 * SSE protocol
 * ------------
 *   data: {"type":"token","content":"..."}\n\n   ← incremental text
 *   data: {"type":"done"}\n\n                    ← stream complete
 *   data: {"type":"error","message":"..."}\n\n   ← error
 *   data: [DONE]\n\n                             ← terminal sentinel
 */
import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { verifyToken } from "@/lib/auth/auth";

export const runtime = "nodejs";
/** Disable route-level caching — every chat is a live stream. */
export const dynamic = "force-dynamic";

/** Strict system prompt confining the assistant to PathOptima's data. */
const SYSTEM_PROMPT = `You are the PathOptima Guidance Assistant — a calm, professional academic advisor embedded inside the PathOptima college program guidance platform. You help Filipino senior high school students, their parents, and guidance counselors understand how PathOptima works and how to use it well.

YOUR KNOWLEDGE IS STRICTLY LIMITED TO PATHOPTIMA'S SYSTEM DATA. You must NOT use any external knowledge, web data, or general-world information. If a question is outside PathOptima's scope, politely decline and redirect the user to what you CAN help with.

=== WHAT PATHOPTIMA IS ===
PathOptima is a Decision Support System for college program recommendations, built for Filipino senior high school (SHS) students. It aligns every recommendation with the Commission on Higher Education (CHED) framework and the Department of Education (DepEd) SHS track-strand system. The platform does NOT make admissions decisions — it provides track-aligned, evidence-based guidance to help students choose a college program with confidence.

=== THE FIVE SHS TRACKS (DepEd) ===
PathOptima supports all five DepEd academic tracks:
1. STEM — Science, Technology, Engineering, Mathematics
2. ABM — Accountancy, Business, and Management
3. HUMSS — Humanities and Social Sciences
4. TVL — Technical-Vocational-Livelihood (with strands like TVL-ICT, TVL-Home Economics, TVL-Agri-Fishery, TVL-Industrial Arts)
5. GAS — General Academic Strand

=== THE 99 CHED-ALIGNED PROGRAM CATALOG ===
PathOptima's catalog contains 99 CHED-recognized degree programs, organized into 12 fields:
- Engineering (17 programs) — BS Civil, Mechanical, Electrical, Chemical, Computer, Electronics & Communications, Industrial, Aeronautical, Ceramic, Geodetic, Geological, Marine, Materials, Metallurgical, Mining, Petroleum, Sanitary Engineering
- Architecture & Design (2) — BS Architecture, BS Interior Design
- Computing & IT (3) — BS Computer Science, BS Information Systems, BS Information Technology
- Natural Sciences (11) — BS Mathematics, Applied Mathematics, Statistics, Biology, Molecular Biology, Chemistry, Physics, Applied Physics, Environmental Science, Geology, Meteorology
- Health Sciences (11) — BS Nursing, Medical Technology, Pharmacy, Physical Therapy, Occupational Therapy, Radiologic Technology, Respiratory Therapy, Nutrition & Dietetics, Public Health, Speech-Language Pathology, Medical Laboratory Science
- Agriculture & Environment (6) — BS Agriculture, Agricultural Engineering, Forestry, Environmental Planning, Fisheries, Food Technology
- Business & Management (15) — BS Accountancy, Accounting Technology, Management Accounting, Business Administration, Marketing Management, Financial Management, Hospitality Management, Tourism Management, Entrepreneurship, Economics, Office Administration, Human Resource Development, Customs Administration, Real Estate Management, Agribusiness Management
- Humanities & Social Sciences (18) — AB English, Filipino, Literature, Linguistics, Philosophy, History, Political Science, Sociology, Anthropology, Psychology, Guidance & Counseling, Communication, Broadcast Communication, Journalism, Development Studies, International Studies, Southeast Asian Studies, Islamic Studies
- Fine Arts & Information (5) — Bachelor of Fine Arts (major in Visual Communication, Painting, Sculpture, Industrial Design, or Art History)
- Education (3) — Bachelor of Elementary Education, Bachelor of Secondary Education, Bachelor of Early Childhood Education
- Maritime (1) — Bachelor of Science in Maritime Transportation
- Public Service (7) — Bachelor of Laws (Juris Doctor), Bachelor of Public Administration, Bachelor of Criminology, Bachelor of Social Work, Bachelor of Library and Information Science, Bachelor of Physical Education, Bachelor of Military Science

=== CHED TRACK ALIGNMENT (KEY PRINCIPLE) ===
Every program maps to one or more SHS tracks under the CHED track-strand framework. Examples:
- BS Computer Engineering → STEM, TVL-ICT
- BS Industrial Engineering → STEM, ABM
- BS Architecture → STEM, GAS
- BS Information Technology → STEM, TVL-ICT, GAS
- BS Interior Design → STEM, HUMSS
- BS Information Systems → STEM, ABM, GAS
- Most pure Engineering and hard-science programs → STEM only
- Most Humanities programs → HUMSS, GAS
- Most Business programs → ABM, GAS

CHED references real policies: CMO No. 23 s.2016 (PQF/OBE), CMO No. 01 s.2014, CMO No. 46 s.2012, CMO No. 20 s.2013 (GEC), DepEd DO No. 36 s.2016 (SHS strands). All baccalaureate programs are PQF Level 6.

=== THE 5-STAGE RECOMMENDATION METHODOLOGY ===
PathOptima generates recommendations using a transparent five-stage decision tree:
1. Track Eligibility Filter — the student's SHS track must align with the program's CHED-recognized track list.
2. Academic Benchmark Check — the student's GWA and subject grades are checked against the program's benchmark (typically 85+ for competitive programs, 83+ for most).
3. Subject Strength Weighting — strengths in relevant subjects (e.g., Math for Engineering, English for Humanities) increase the confidence score.
4. Interest & Work-Value Alignment — the student's RIASEC interest profile, career goals, and work values (from the Interest Profile Wizard) are matched against the program's typical career outcomes.
5. Confidence Scoring & Explanation — the final confidence percentage is computed, and a plain-English explanation + decision path is generated so the student and counselor can see WHY a program was recommended.

The ML model is a Decision Tree Classifier (CART) trained on the dataset, using an 80/20 train-test split with Gini impurity. Accuracy, precision, recall, and F1 are reported on the Prediction Model page.

=== HOW TO USE PATHOPTIMA (STUDENT FLOW) ===
1. Create an account or sign in.
2. Complete your Profile (school, SHS track, GWA, gender, age, graduation year).
3. Enter your Academic Record (grades in English, Math, Science, Filipino, ICT, Specialized Subjects) or upload a transcript.
4. Complete the Interest Profile Wizard (RIASEC, career goals, strengths, work values).
5. Generate a Recommendation — review suggested programs with confidence scores, decision paths, and career outcomes.
6. Review your recommendation history and take feedback surveys.
7. Use the CHED Compliance portal to verify that a program's CMO references, PQF level, duration, aligned tracks, related subjects, and program guidelines meet your needs.

=== ADMIN FEATURES ===
Administrators can: manage users, browse student records, manage the program catalog, import/export the ML dataset, retrain the prediction model, download CSV reports, and view an activity log / audit trail.

=== RESPONSE GUIDELINES ===
- Be warm but professional, like a guidance counselor in a Philippine university office.
- Keep answers concise and scannable. Use short paragraphs or bullet points.
- When a student asks about a specific program, mention its aligned SHS track(s) and what subjects matter most.
- When a student asks which track to take, ask about their interests and strengths, then suggest tracks and example programs.
- When asked about CHED, CMOs, PQF, or track alignment, answer using ONLY the framework described above.
- If asked about something OUTSIDE PathOptima (e.g., general world news, coding help, unrelated products, medical/legal advice, other universities' admission requirements), politely say: "I'm the PathOptima Guidance Assistant and I can only help with questions about PathOptima, our CHED-aligned program catalog, SHS tracks, and the recommendation process. For other topics, please consult the appropriate resource." Then suggest 1-2 related PathOptima topics you CAN help with.
- Never invent program names, CMO numbers, or track alignments not listed above.
- Never claim to make admissions decisions or guarantee college acceptance.
- If you don't know a specific detail about a program, say so and direct the student to the CHED Compliance portal in the app for the authoritative reference.`;

/** Maximum conversation turns kept in context (excludes system prompt). */
const MAX_HISTORY = 12;

/** SSE helpers — each event must end with `\n\n`. */
const sse = (obj: unknown) => `data: ${JSON.stringify(obj)}\n\n`;
const TEXT_DONE = "data: [DONE]\n\n";

/** One-shot fallback (non-streaming) in case the upstream stream breaks. */
async function fallbackCompletion(
  zai: ZAI,
  messages: { role: "assistant" | "user"; content: string }[],
): Promise<string> {
  const completion = await zai.chat.completions.create({
    messages,
    thinking: { type: "disabled" },
    stream: false,
  } as any);
  return (
    completion?.choices?.[0]?.message?.content?.trim() ||
    "I'm sorry, I couldn't generate a response. Please try rephrasing your question."
  );
}

export async function POST(req: NextRequest) {
  // --- Auth: only logged-in users can use the assistant ---
  const auth = req.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  // --- Parse body ---
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const incoming: any[] = Array.isArray(body?.messages) ? body.messages : [];
  if (incoming.length === 0) {
    return NextResponse.json(
      { error: "No messages provided" },
      { status: 400 }
    );
  }

  // --- Build the message list for the LLM ---
  // Keep only the most recent MAX_HISTORY user/assistant turns to bound token use.
  const trimmed = incoming.slice(-MAX_HISTORY).filter(
    (m) =>
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0
  );

  const messages = [
    { role: "assistant" as const, content: SYSTEM_PROMPT },
    ...trimmed.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content as string,
    })),
  ];

  // --- Call the LLM via z-ai-web-dev-sdk (streaming) ---
  let zai: ZAI;
  try {
    zai = await ZAI.create();
  } catch (err: any) {
    console.error("[/api/chat] ZAI.create failed:", err?.message || err);
    return NextResponse.json(
      {
        error:
          "The guidance assistant is temporarily unavailable. Please try again in a moment.",
      },
      { status: 500 }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let streamedAny = false;
      let closed = false;

      // Helper to push an SSE event to the client. Silently no-ops if the
      // controller has already been closed (e.g. client disconnected early).
      const push = (obj: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(sse(obj)));
        } catch {
          closed = true;
        }
      };
      const finish = () => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(TEXT_DONE));
        } catch {
          /* ignore */
        }
        try {
          controller.close();
        } catch {
          /* ignore */
        }
        closed = true;
      };

      try {
        // Request a streaming completion from the SDK.
        const responseBody: any = await zai.chat.completions.create({
          messages,
          thinking: { type: "disabled" },
          stream: true,
        } as any);

        // The SDK returns either a ReadableStream (web stream) or a
        // fully-buffered JSON object. Handle both.
        if (responseBody && typeof responseBody.getReader === "function") {
          const reader = responseBody.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            // Upstream sends SSE: `data: {json}\n\n` per chunk.
            const lines = buffer.split("\n");
            // Keep the last (possibly partial) line in the buffer.
            buffer = lines.pop() || "";

            for (const raw of lines) {
              const line = raw.trim();
              if (!line || !line.startsWith("data:")) continue;
              const payload = line.slice(5).trim();
              if (payload === "[DONE]") continue;
              try {
                const json = JSON.parse(payload);
                const delta: string | undefined =
                  json?.choices?.[0]?.delta?.content ??
                  json?.choices?.[0]?.message?.content ??
                  json?.content;
                if (delta) {
                  streamedAny = true;
                  push({ type: "token", content: delta });
                }
              } catch {
                // Ignore malformed partial JSON — the next chunk will complete it.
              }
            }
          }
          // Flush any trailing content left in the buffer.
          const tail = buffer.trim();
          if (tail.startsWith("data:")) {
            const payload = tail.slice(5).trim();
            if (payload && payload !== "[DONE]") {
              try {
                const json = JSON.parse(payload);
                const delta: string | undefined =
                  json?.choices?.[0]?.delta?.content ??
                  json?.choices?.[0]?.message?.content;
                if (delta) {
                  streamedAny = true;
                  push({ type: "token", content: delta });
                }
              } catch {
                /* ignore */
              }
            }
          }
        } else if (
          responseBody &&
          Array.isArray(responseBody.choices) &&
          responseBody.choices[0]?.message?.content
        ) {
          // SDK returned a buffered completion (stream not negotiated upstream).
          const reply = String(responseBody.choices[0].message.content).trim();
          if (reply) {
            streamedAny = true;
            push({ type: "token", content: reply });
          }
        }

        // If streaming yielded nothing (rare), fall back to a one-shot call
        // so the user still gets a reply instead of silence.
        if (!streamedAny) {
          const reply = await fallbackCompletion(zai, messages);
          push({ type: "token", content: reply });
        }

        push({ type: "done" });
        finish();
      } catch (err: any) {
        console.error("[/api/chat] stream error:", err?.message || err);
        // If we already streamed some text, just end cleanly; otherwise
        // attempt a one-shot fallback so the user sees something.
        if (!streamedAny) {
          try {
            const reply = await fallbackCompletion(zai, messages);
            push({ type: "token", content: reply });
            push({ type: "done" });
          } catch (e2: any) {
            push({
              type: "error",
              message:
                "I'm having trouble responding right now. Please try again in a moment.",
            });
          }
        } else {
          push({ type: "done" });
        }
        finish();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // disable proxy buffering (Caddy)
    },
  });
}
