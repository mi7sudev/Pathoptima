/**
 * ML Service - manages the Decision Tree model lifecycle.
 * The model is trained on startup and can be retrained by admin.
 * Persisted to DB as MLModelMeta; the tree itself is kept in memory.
 */

import { db } from "@/lib/db";
import {
  trainDecisionTree,
  trainTestSplit,
  evaluate,
  predictTopN,
  traceDecisionPath,
  type TrainedModel,
  type Metrics,
  type TreeNode,
} from "./decision-tree";
import {
  FEATURE_NAMES,
  TRACKS,
  TRACK_ENCODING,
  COLLEGE_PROGRAMS,
  generateDataset,
  buildFeatures,
  getProgramInfo,
} from "./training-data";
import {
  getChedInfo,
  computeChedTrackAlignment,
  CHED_GENERAL_GUIDELINES,
} from "./ched-data";
import {
  runChedAlgorithm,
  type ChedAlgorithmResult,
  type StageResult,
} from "./ched-algorithm";
import {
  computeProfileMatch,
  parseProfile,
  type InterestProfile,
  type ProfileMatchResult,
} from "./student-profile";

// In-memory model store (singleton per server process)
let currentModel: TrainedModel | null = null;
let currentMetrics: Metrics | null = null;

export type PredictionInput = {
  track: string;
  gwa: number;
  english: number;
  math: number;
  science: number;
  filipino: number;
  ict: number;
  specializedSubjects: number;
  customSubjects?: { name: string; grade: number }[];
  /** Optional: the student's multi-dimensional interest profile. When
   *  provided, an Interest & Aptitude Fit score is computed and blended
   *  into the final confidence. */
  interestProfile?: InterestProfile | null;
};

export type Recommendation = {
  program: string;
  confidence: number;
  description: string;
  fullDescription: string;
  careers: string[];
  careerPath: { role: string; level: string; years: string; description: string }[];
  coreSkills: string[];
  skillsToDevelop: string[];
  duration: string;
  curriculum: string[];
  prerequisites: string[];
  industries: string[];
  salaryRange: { entry: string; mid: string; senior: string };
  outlook: string;
  demandLevel: string;
  furtherStudy: string[];
  certifications: string[];
  guidelines: string[];
  bestForTracks: string[];
  matchingTrack: string;
  decisionPath: string[];
  explanation: string;
  strengths: string[];
  weaknesses: string[];
  topPrograms: { program: string; confidence: number }[];
  matchAnalysis: { subject: string; grade: number; relevance: string; level: "Excellent" | "Good" | "Average" | "Needs Improvement" }[];
  // CHED (Commission on Higher Education) alignment
  ched: {
    cmo: string;
    cmoTitle: string;
    pqfLevel: number;
    duration: string;
    alignedTracks: string[];
    relatedSubjects: string[];
    professionalLicense?: string;
    coeField?: string;
    programGuidelines: string[];
    generalGuidelines: string[];
    trackAlignment: { score: number; aligned: boolean; status: "Aligned" | "Adjacent" | "Not Aligned" };
    subjectCompliance: { subject: string; grade: number; required: boolean; met: boolean }[];
    overallCompliance: number; // 0-100
    complianceStatus: "Fully Compliant" | "Partially Compliant" | "Non-Compliant";
    summary: string;
  };
  /**
   * Formal CHED-derived algorithm result. 5-stage scoring methodology
   * (Track-Strand Eligibility, OBE Readiness, PQF Rigor, Subject
   * Compliance, Curriculum Coherence) — each stage mapped to a specific
   * CHED issuance. See `ched-algorithm.ts` for the full methodology.
   */
  chedAlgorithm: ChedAlgorithmResult;
  /**
   * Multi-dimensional Interest & Aptitude Fit (RIASEC + career goals +
   * strengths + work values). Null when the student has not yet
   * completed the profile evaluation — the blend then falls back to
   * academic + ML only. See `student-profile.ts`.
   */
  profileFit: ProfileMatchResult | null;
};

/** Ensure model is loaded; train if needed */
export async function ensureModel(): Promise<TrainedModel> {
  if (currentModel) return currentModel;
  return await retrainModel();
}

/** Retrain the model from the Dataset table (or synthetic seed) and persist metrics */
export async function retrainModel(): Promise<TrainedModel> {
  // Pull dataset rows from DB
  const rows = await db.dataset.findMany();
  let samples;
  if (rows.length >= 20) {
    samples = rows.map((r) => ({
      features: [
        TRACK_ENCODING[r.track] ?? 4,
        r.gwa,
        r.english,
        r.math,
        r.science,
        r.filipino,
        r.ict,
        r.specializedSubjects,
      ],
      label: r.collegeProgram,
    }));
  } else {
    // Fall back to synthetic dataset
    samples = generateDataset(600);
  }

  const { train, test } = trainTestSplit(samples, 0.2);
  const model = trainDecisionTree(train, [...FEATURE_NAMES], 8, 4);
  const metrics = evaluate(model.tree, test);

  currentModel = model;
  currentMetrics = metrics;

  // Persist metadata to DB
  const lastVersion = await db.mLModelMeta.findFirst({
    orderBy: { version: "desc" },
  });
  await db.mLModelMeta.create({
    data: {
      version: (lastVersion?.version || 0) + 1,
      accuracy: metrics.accuracy,
      precision: metrics.precision,
      recall: metrics.recall,
      f1Score: metrics.f1Score,
      samples: samples.length,
      features: JSON.stringify([...FEATURE_NAMES]),
      confusionMatrix: JSON.stringify(metrics.confusionMatrix),
    },
  });

  return model;
}

/** Generate a recommendation for a student */
export async function generateRecommendation(
  input: PredictionInput
): Promise<Recommendation> {
  const model = await ensureModel();
  const features = buildFeatures(input);
  const topPrograms = predictTopN(model.tree, features, 5);
  const decisionPath = traceDecisionPath(model.tree, features, [...FEATURE_NAMES]);

  const best = topPrograms[0];
  const program = best?.program || "BS Information Technology";
  const mlConfidence = best?.confidence || 0.5;
  const info = getProgramInfo(program);

  // ---- Formal CHED-derived algorithm (5 stages, CMO-referenced) ----
  // See src/lib/ml/ched-algorithm.ts for the full methodology.
  const chedAlgorithm = runChedAlgorithm(input, program);

  // ---- Multi-dimensional Interest & Aptitude Fit ----
  // See src/lib/ml/student-profile.ts for the 4-dimension scoring model
  // (RIASEC interests, career goals, strengths, work values). When the
  // student has not yet completed the profile evaluation, this is null
  // and the blend falls back to ML + CHED only.
  const profileFit = computeProfileMatch(input.interestProfile || null, program);

  // ---- CHED alignment layer (legacy summary fields, kept for UI compat) ----
  const chedInfo = getChedInfo(program);
  const trackAlignment = computeChedTrackAlignment(input.track, program);

  // CHED subject compliance: for each CHED-related subject, check the student
  // has it and meets a CHED-aligned benchmark (>= 80 to be considered "met").
  const subjectLabelToKey: Record<string, keyof PredictionInput | "custom"> = {
    English: "english",
    Mathematics: "math",
    Science: "science",
    Filipino: "filipino",
    ICT: "ict",
    "Specialized Subjects": "specializedSubjects",
  };
  const chedBenchmark = 80; // minimum grade CHED-aligned programs generally expect
  const subjectCompliance = chedInfo.relatedSubjects.map((subj) => {
    const key = subjectLabelToKey[subj];
    let grade: number | null = null;
    if (key && key !== "custom") {
      const v = input[key as "english" | "math" | "science" | "filipino" | "ict" | "specializedSubjects"];
      if (typeof v === "number") grade = v;
    } else if (key === "custom") {
      // Match a custom subject by name (case-insensitive partial)
      const cs = (input.customSubjects || []).find((c) =>
        c.name.toLowerCase().includes(subj.toLowerCase()) || subj.toLowerCase().includes(c.name.toLowerCase())
      );
      if (cs) grade = cs.grade;
    } else {
      // Subjects not in the standard 6 (e.g. Arts, Chemistry, Physics, Biology)
      const cs = (input.customSubjects || []).find((c) =>
        c.name.toLowerCase().includes(subj.toLowerCase()) || subj.toLowerCase().includes(c.name.toLowerCase())
      );
      if (cs) grade = cs.grade;
    }
    return {
      subject: subj,
      grade: grade ?? 0,
      required: true,
      met: grade != null && grade >= chedBenchmark,
    };
  });

  // Overall CHED compliance: weighted blend of track alignment + subject compliance
  const subjectMetRatio =
    subjectCompliance.length > 0
      ? subjectCompliance.filter((s) => s.met).length / subjectCompliance.length
      : 0;
  const overallCompliance = Math.round(
    (trackAlignment.score * 0.5 + subjectMetRatio * 100 * 0.5)
  );
  const complianceStatus: "Fully Compliant" | "Partially Compliant" | "Non-Compliant" =
    overallCompliance >= 85 && trackAlignment.aligned
      ? "Fully Compliant"
      : overallCompliance >= 50
      ? "Partially Compliant"
      : "Non-Compliant";

  // ---- Final confidence blend ----
  // Three signal sources contribute to the final confidence:
  //   1. ML model statistical confidence (pattern-match on grades/track)
  //   2. CHED-derived academic readiness (5 CMO-referenced stages)
  //   3. Interest & Aptitude Fit (RIASEC + goals + strengths + values)
  //
  // When the student has completed the interest profile, all three
  // contribute (ML 20%, CHED 45%, Profile 35%). When not, we fall back
  // to ML + CHED only (ML 60%, CHED 40%) to preserve backward compat.
  const chedScoreFrac = chedAlgorithm.overallScore / 100;
  let blendedConfidence: number;
  if (profileFit) {
    const mlW = 0.20;
    const chedW = 0.45;
    const profileW = 0.35;
    blendedConfidence =
      mlConfidence * mlW +
      chedScoreFrac * chedW +
      (profileFit.overallScore / 100) * profileW;
  } else {
    const chedWeight = 0.4;
    blendedConfidence =
      mlConfidence * (1 - chedWeight) + chedScoreFrac * chedWeight;
  }
  // Apply a hard penalty when CHED stage 1 (eligibility gate) fails —
  // the student's track is NOT in CHED's aligned-track list.
  if (!chedAlgorithm.stages[0].passed) {
    blendedConfidence *= 0.7;
  }
  blendedConfidence = Math.max(0, Math.min(1, blendedConfidence));
  const confidence = blendedConfidence;

  // CHED summary sentence for the explanation/UI
  const chedSummary = (() => {
    const parts: string[] = [];
    parts.push(
      `Per the PathOptima CHED-Aligned Methodology ${chedAlgorithm.version}, ${program} scores ${chedAlgorithm.overallScore}/100 across 5 CHED-framework stages (${chedAlgorithm.eligibility}).`
    );
    parts.push(
      `Stage 1 (Track-Strand Eligibility, DepEd DO 36 s.2016): ${chedAlgorithm.stages[0].score}/100 — ${trackAlignment.status}.`
    );
    parts.push(
      `Stage 4 (Subject Compliance, ${chedInfo.cmo}): ${chedAlgorithm.stages[3].score}/100.`
    );
    parts.push(`Overall CHED compliance: ${overallCompliance}% — ${complianceStatus}.`);
    if (profileFit) {
      parts.push(
        `Interest & Aptitude Fit (RIASEC + goals + strengths + values): ${profileFit.overallScore}/100.`
      );
    }
    return parts.join(" ");
  })();

  // Determine strengths and weaknesses
  const subjectNames = ["english", "math", "science", "filipino", "ict", "specializedSubjects"] as const;
  const subjectLabels: Record<string, string> = {
    english: "English",
    math: "Mathematics",
    science: "Science",
    filipino: "Filipino",
    ict: "ICT",
    specializedSubjects: "Specialized Subjects",
  };
  const subjectValues: { name: string; value: number }[] = subjectNames.map((s) => ({
    name: subjectLabels[s],
    value: input[s] as number,
  }));
  // Append user-defined additional subjects (not part of the ML feature vector,
  // but included in the analysis so they are reflected in the recommendation)
  const customValues: { name: string; value: number }[] = (input.customSubjects || [])
    .filter((c) => c && c.name && typeof c.grade === "number" && !isNaN(c.grade))
    .map((c) => ({ name: c.name.trim(), value: c.grade }));

  const allValues = [...subjectValues, ...customValues];

  const strengths = allValues
    .filter((s) => s.value >= 88)
    .sort((a, b) => b.value - a.value)
    .map((s) => `${s.name} (${s.value})`);
  const weaknesses = allValues
    .filter((s) => s.value < 83)
    .sort((a, b) => a.value - b.value)
    .map((s) => `${s.name} (${s.value})`);

  if (strengths.length === 0) {
    const top = allValues.sort((a, b) => b.value - a.value).slice(0, 2);
    strengths.push(...top.map((s) => `${s.name} (${s.value})`));
  }

  // Build human-readable explanation
  const explanationParts: string[] = [];
  explanationParts.push(
    `Based on your ${input.track} track specialization with a GWA of ${input.gwa}, the Decision Tree model identified this program as your strongest match.`
  );
  if (strengths.length > 0) {
    explanationParts.push(`Your strongest subjects are ${strengths.join(", ")}.`);
  }
  if (weaknesses.length > 0) {
    explanationParts.push(`Consider improving in ${weaknesses.join(", ")}.`);
  }
  if (input.gwa >= 90) {
    explanationParts.push("Your excellent overall academic performance strongly supports this recommendation.");
  } else if (input.gwa >= 85) {
    explanationParts.push("Your solid academic standing aligns well with this program.");
  }
  // Append CHED context to the explanation
  explanationParts.push(chedSummary);
  // Append Interest & Aptitude Fit context
  if (profileFit) {
    explanationParts.push(profileFit.summary);
  }

  const explanation = explanationParts.join(" ");

  // Build detailed match analysis - relevance of each subject to the recommended program
  const subjectRelevance: Record<string, (program: string) => string> = {
    english: (p) => {
      if (p.includes("Communication") || p.includes("English") || p.includes("Education") || p.includes("Laws") || p.includes("Psychology")) return "Critical";
      if (p.includes("Business") || p.includes("Marketing") || p.includes("Management") || p.includes("Nursing")) return "High";
      return "Moderate";
    },
    math: (p) => {
      if (p.includes("Engineering") || p.includes("Computer") || p.includes("Mathematics") || p.includes("Physics") || p.includes("Finance") || p.includes("Economics") || p.includes("Accountancy")) return "Critical";
      if (p.includes("Science") || p.includes("Information") || p.includes("Architecture")) return "High";
      return "Moderate";
    },
    science: (p) => {
      if (p.includes("Nursing") || p.includes("Medical") || p.includes("Pharmacy") || p.includes("Biology") || p.includes("Chemistry") || p.includes("Physics") || p.includes("Engineering")) return "Critical";
      if (p.includes("Computer") || p.includes("Information") || p.includes("Architecture")) return "High";
      return "Moderate";
    },
    filipino: (p) => {
      if (p.includes("Education") || p.includes("Filipino")) return "High";
      return "Moderate";
    },
    ict: (p) => {
      if (p.includes("Computer") || p.includes("Information") || p.includes("Electronics") || p.includes("Entertainment") || p.includes("Industrial")) return "Critical";
      if (p.includes("Engineering") || p.includes("Business") || p.includes("Accountancy")) return "High";
      return "Moderate";
    },
    specializedSubjects: (p) => {
      return "High";
    },
  };

  const matchAnalysis = [
    ...subjectValues.map((s) => {
      const rawName = s.name === "Mathematics" ? "math" : s.name === "Science" ? "science" : s.name === "English" ? "english" : s.name === "Filipino" ? "filipino" : s.name === "ICT" ? "ict" : "specializedSubjects";
      const relevance = subjectRelevance[rawName] ? subjectRelevance[rawName](program) : "Moderate";
      const level: "Excellent" | "Good" | "Average" | "Needs Improvement" =
        s.value >= 93 ? "Excellent" : s.value >= 88 ? "Good" : s.value >= 83 ? "Average" : "Needs Improvement";
      return { subject: s.name, grade: s.value, relevance, level };
    }),
    ...customValues.map((s) => {
      const level: "Excellent" | "Good" | "Average" | "Needs Improvement" =
        s.value >= 93 ? "Excellent" : s.value >= 88 ? "Good" : s.value >= 83 ? "Average" : "Needs Improvement";
      return { subject: s.name, grade: s.value, relevance: "Additional Subject", level };
    }),
  ];

  return {
    program,
    confidence: Math.round(confidence * 1000) / 10,
    description: info.description,
    fullDescription: info.fullDescription,
    careers: info.careers,
    careerPath: info.careerPath,
    coreSkills: info.coreSkills,
    skillsToDevelop: info.skillsToDevelop,
    duration: info.duration,
    curriculum: info.curriculum,
    prerequisites: info.prerequisites,
    industries: info.industries,
    salaryRange: info.salaryRange,
    outlook: info.outlook,
    demandLevel: info.demandLevel,
    furtherStudy: info.furtherStudy,
    certifications: info.certifications,
    guidelines: info.guidelines,
    bestForTracks: info.bestForTracks,
    matchingTrack: input.track,
    decisionPath,
    explanation,
    strengths,
    weaknesses,
    matchAnalysis,
    topPrograms: topPrograms.map((p) => ({
      program: p.program,
      confidence: Math.round(p.confidence * 1000) / 10,
    })),
    ched: {
      cmo: chedInfo.cmo,
      cmoTitle: chedInfo.cmoTitle,
      pqfLevel: chedInfo.pqfLevel,
      duration: chedInfo.duration,
      alignedTracks: chedInfo.alignedTracks,
      relatedSubjects: chedInfo.relatedSubjects,
      professionalLicense: chedInfo.professionalLicense,
      coeField: chedInfo.coeField,
      programGuidelines: chedInfo.guidelines,
      generalGuidelines: CHED_GENERAL_GUIDELINES,
      trackAlignment,
      subjectCompliance,
      overallCompliance,
      complianceStatus,
      summary: chedSummary,
    },
    chedAlgorithm,
    profileFit,
  };
}

/** Get current model metrics */
export async function getModelMetrics(): Promise<{
  metrics: Metrics | null;
  model: TrainedModel | null;
  meta: Awaited<ReturnType<typeof db.mLModelMeta.findFirst>>;
}> {
  await ensureModel();
  const meta = await db.mLModelMeta.findFirst({
    orderBy: { version: "desc" },
  });
  return { metrics: currentMetrics, model: currentModel, meta };
}

export { COLLEGE_PROGRAMS, TRACKS, TRACK_ENCODING, FEATURE_NAMES };
