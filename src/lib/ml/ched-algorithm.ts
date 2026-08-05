/**
 * PathOptima CHED-Aligned Recommendation Methodology (v1.0)
 * =====================================================================
 *
 * Our institution's recommendation engine is built directly on the
 * Commission on Higher Education's (CHED) official policy framework.
 * This module operationalizes CHED's Memorandum Orders (CMOs) into a
 * structured, auditable, 5-stage scoring algorithm that determines how
 * a Filipino senior-high-school (SHS) student becomes eligible and
 * ready for a given college program. Every stage is a pure function
 * and every score is traceable to a specific CHED issuance.
 *
 * Frameworks this algorithm is derived from:
 *   1. CMO No. 46, s. 2012  — Outcomes-Based Education (OBE) framework.
 *   2. CMO No. 23, s. 2016  — Philippine Qualifications Framework (PQF).
 *   3. CMO No. 20, s. 2013  — General Education Curriculum (GEC).
 *   4. DepEd DO No. 36, s. 2016 — Senior High School tracks/strands.
 *   5. Program-specific CMOs (PSGs) — admission subjects, outcomes,
 *      duration, OJT, and license requirements per program.
 *   6. CMO No. 38, s. 2021  — ETEEAP (prior-learning assessment),
 *      used as the philosophical basis for stage 5 (curriculum
 *      coherence), which credits demonstrated prior learning.
 *
 * The 5 stages (each weighted, all summing to 100%):
 *
 *   Stage 1 — Track-Strand Eligibility           (30%)  → DepEd DO 36
 *   Stage 2 — OBE Program Outcomes Readiness      (25%)  → CMO 46 s.2012
 *   Stage 3 — PQF Level 6 Academic Rigor          (15%)  → CMO 23 s.2016
 *   Stage 4 — Subject-Specific Compliance         (20%)  → Program CMO
 *   Stage 5 — Curriculum Coherence (Prior Learn.) (10%)  → CMO 38 s.2021
 *
 * The CHED score is then blended with the ML model's statistical
 * confidence and the student's Interest & Aptitude Fit profile to
 * produce the final recommendation ranking. See `service.ts` for the
 * blend step and `student-profile.ts` for the profile dimension.
 */

import {
  getChedInfo,
  computeChedTrackAlignment,
  normalizeTrack,
  CHED_PROGRAM_INFO,
} from "./ched-data";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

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
};

export type StageResult = {
  /** Stage number, 1-5 */
  stage: number;
  /** Human-readable stage name */
  name: string;
  /** CHED issuance this stage is derived from */
  reference: string;
  /** Short label of the issuance */
  referenceLabel: string;
  /** Stage score, 0-100 */
  score: number;
  /** Stage weight in the final blended score, 0-1 */
  weight: number;
  /** Weighted contribution = score * weight */
  contribution: number;
  /** Human-readable explanation of how the score was computed */
  rationale: string;
  /** Whether this stage acts as a hard filter (eligibility gate) */
  isGate: boolean;
  /** Whether the student passed the gate (always true for non-gate stages) */
  passed: boolean;
  /** Optional per-component breakdown for UI display */
  components?: { label: string; value: string; raw: number }[];
};

export type ChedAlgorithmResult = {
  /** Overall CHED-framework-derived score, 0-100 */
  overallScore: number;
  /** Per-stage results, in stage order */
  stages: StageResult[];
  /** Eligibility verdict after stage 1 */
  eligibility: "Eligible" | "Conditional" | "Not Eligible";
  /** Short, citable methodology summary */
  methodology: string;
  /** Full methodology description with CMO references */
  references: { cmo: string; title: string; usage: string }[];
  /** Version tag of this methodology */
  version: string;
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Resolve a CHED related-subject label to a numeric student grade. */
function resolveSubjectGrade(
  label: string,
  input: PredictionInput
): number | null {
  const map: Record<string, keyof PredictionInput> = {
    English: "english",
    Mathematics: "math",
    Science: "science",
    Filipino: "filipino",
    ICT: "ict",
    "Specialized Subjects": "specializedSubjects",
  };
  const key = map[label];
  if (key) {
    const v = input[key as "english"];
    if (typeof v === "number" && !isNaN(v)) return v;
  }
  // Custom subjects (e.g. Physics, Biology, Chemistry, Arts, Economics…)
  const cs = (input.customSubjects || []).find(
    (c) =>
      c.name.toLowerCase().includes(label.toLowerCase()) ||
      label.toLowerCase().includes(c.name.toLowerCase())
  );
  return cs && typeof cs.grade === "number" ? cs.grade : null;
}

/** Program "rigor tier" derived from CHED program durations and license
 *  requirements. Highly rigorous programs (5-year, board-exam-gated)
 *  demand a higher GWA per CHED admission guidance. */
function getRigorTier(program: string): {
  tier: "high" | "rigorous" | "standard";
  gwaThreshold: number;
  label: string;
} {
  const high = [
    "Accountancy",
    "Aeronautical",
    "Architecture",
    "Ceramic",
    "Criminology",
    "Engineering",
    "Geodetic",
    "Geological",
    "Marine Engineering",
    "Marine Transportation",
    "Materials",
    "Medical Technology",
    "Metallurgical",
    "Midwifery",
    "Mining",
    "Nursing",
    "Nutrition",
    "Occupational Therapy",
    "Petroleum",
    "Pharmacy",
    "Physical Therapy",
    "Radiologic",
    "Respiratory",
    "Sanitary",
  ];
  const rigorous = [
    "Accounting Technology",
    "Agribusiness",
    "Agriculture",
    "Agroforestry",
    "Anthropology",
    "Applied Mathematics",
    "Applied Physics",
    "Biology",
    "Broadcasting",
    "Business Administration",
    "Business Economics",
    "Chemistry",
    "Communication",
    "Community Development",
    "Computer Science",
    "Economics",
    "Education",
    "Entrepreneurship",
    "Environmental Science",
    "Food Technology",
    "Foreign Service",
    "Forensic",
    "Geology",
    "Human Resource",
    "Industrial Design",
    "Information Systems",
    "Information Technology",
    "Interior Design",
    "International Studies",
    "Journalism",
    "Library",
    "Linguistics",
    "Literature",
    "Mathematics",
    "Molecular Biology",
    "Operations Management",
    "Painting",
    "Philosophy",
    "Physics",
    "Psychology",
    "Public Administration",
    "Sculpture",
    "Sociology",
    "Sports Science",
    "Statistics",
    "Visual Communication",
  ];
  if (high.some((k) => program.includes(k))) {
    return { tier: "high", gwaThreshold: 85, label: "Highly rigorous (5-year / board exam)" };
  }
  if (rigorous.some((k) => program.includes(k))) {
    return { tier: "rigorous", gwaThreshold: 82, label: "Rigorous (analytical / professional)" };
  }
  return { tier: "standard", gwaThreshold: 80, label: "Standard baccalaureate" };
}

/** Curriculum-coherence hints: specialized subjects / custom subjects
 *  that CHED-recognized programs typically build upon. Used by stage 5. */
const COHERENCE_HINTS: Record<string, string[]> = {
  "BS Aeronautical Engineering": ["Physics", "Mathematics", "Aerodynamics", "Aviation", "Calculus"],
  "BS Ceramic Engineering": ["Chemistry", "Materials", "Physics", "Science", "Mathematics"],
  "BS Chemical Engineering": ["Chemistry", "Physics", "Mathematics", "Thermodynamics", "Science"],
  "BS Civil Engineering": ["Physics", "Mathematics", "Calculus"],
  "BS Computer Engineering": ["Physics", "Mathematics", "ICT", "Electronics"],
  "BS Electrical Engineering": ["Physics", "Mathematics", "Calculus"],
  "BS Electronics and Communications Engineering": ["Physics", "Mathematics", "Electronics", "ICT"],
  "BS Geodetic Engineering": ["Mathematics", "Physics", "Surveying", "Geomatics", "Geography"],
  "BS Geological Engineering": ["Geology", "Physics", "Mathematics", "Earth Science", "Chemistry"],
  "BS Industrial Engineering": ["Mathematics", "Statistics", "Management", "Engineering", "Operations"],
  "BS Marine Engineering": ["Physics", "Mathematics", "Mechanical", "Engine", "Thermodynamics"],
  "BS Materials Engineering": ["Chemistry", "Physics", "Materials", "Mathematics", "Science"],
  "BS Mechanical Engineering": ["Physics", "Mathematics", "Calculus"],
  "BS Metallurgical Engineering": ["Chemistry", "Materials", "Physics", "Metallurgy", "Mathematics"],
  "BS Mining Engineering": ["Mathematics", "Physics", "Geology", "Surveying", "Chemistry"],
  "BS Petroleum Engineering": ["Physics", "Chemistry", "Geology", "Mathematics", "Thermodynamics"],
  "BS Sanitary Engineering": ["Chemistry", "Biology", "Physics", "Environmental", "Health"],
  "BS Architecture": ["Arts", "Drawing", "Mathematics", "Physics"],
  "BS Interior Design": ["Arts", "Drawing", "Design", "Mathematics", "Color"],
  "BS Computer Science": ["Programming", "Computer", "ICT", "Discrete Math"],
  "BS Information Systems": ["Business", "ICT", "Computer", "Analytics"],
  "BS Information Technology": ["Programming", "Computer", "ICT", "Networking"],
  "BS Mathematics": ["Mathematics", "Calculus", "Statistics"],
  "BS Applied Mathematics": ["Mathematics", "Calculus", "Statistics", "Algebra", "Modeling"],
  "BS Statistics": ["Statistics", "Mathematics", "Probability", "Data", "Calculus"],
  "BS Biology": ["Biology", "Chemistry", "Science"],
  "BS Molecular Biology": ["Biology", "Chemistry", "Genetics", "Microbiology", "Science"],
  "BS Chemistry": ["Chemistry", "Science", "Mathematics"],
  "BS Physics": ["Physics", "Mathematics", "Calculus"],
  "BS Applied Physics": ["Physics", "Mathematics", "Calculus", "Computational", "Electronics"],
  "BS Environmental Science": ["Biology", "Chemistry", "Ecology", "Science", "Environment"],
  "BS Geology": ["Geology", "Earth Science", "Chemistry", "Physics", "Mathematics"],
  "BS Forensic Science": ["Biology", "Chemistry", "Physics", "Forensic", "Science"],
  "BS Agriculture": ["Biology", "Chemistry", "Agronomy", "Soil", "Botany"],
  "BS Agribusiness": ["Business", "Agriculture", "Economics", "Mathematics", "Management"],
  "BS Agroforestry": ["Forestry", "Agriculture", "Biology", "Ecology", "Botany"],
  "BS Fisheries": ["Biology", "Aquaculture", "Chemistry", "Ecology", "Science"],
  "BS Forestry": ["Forestry", "Biology", "Ecology", "Botany", "Conservation"],
  "BS Food Technology": ["Chemistry", "Biology", "Food", "Microbiology", "Science"],
  "BS Nursing": ["Biology", "Chemistry", "Science", "Health"],
  "BS Medical Technology": ["Biology", "Chemistry", "Science"],
  "BS Pharmacy": ["Chemistry", "Biology", "Science"],
  "BS Midwifery": ["Biology", "Health", "Anatomy", "Science", "Chemistry"],
  "BS Nutrition and Dietetics": ["Chemistry", "Biology", "Nutrition", "Health", "Science"],
  "BS Occupational Therapy": ["Biology", "Psychology", "Health", "Anatomy", "Science"],
  "BS Physical Therapy": ["Biology", "Anatomy", "Physiology", "Health", "Science"],
  "BS Radiologic Technology": ["Physics", "Biology", "Anatomy", "Health", "Science"],
  "BS Respiratory Therapy": ["Biology", "Anatomy", "Physiology", "Health", "Science"],
  "BS Speech-Language Pathology": ["Biology", "Anatomy", "Linguistics", "Psychology", "Health"],
  "BS Sports Science": ["Biology", "Physiology", "Anatomy", "Health", "Fitness"],
  "BS Accountancy": ["Accountancy", "Business", "Mathematics", "Economics"],
  "BS Accounting Technology": ["Accountancy", "Mathematics", "Business", "Taxation", "Auditing"],
  "BS Business Administration": ["Business", "Management", "Economics"],
  "BS Business Administration Major in Business Economics": ["Economics", "Mathematics", "Business", "Statistics", "Finance"],
  "BS Business Administration Major in Financial Management": ["Finance", "Business", "Mathematics", "Economics"],
  "BS Business Administration Major in Human Resource Development": ["Management", "Business", "Psychology", "Communication", "Leadership"],
  "BS Business Administration Major in Marketing Management": ["Business", "Marketing", "Economics"],
  "BS Business Administration Major in Operations Management": ["Operations", "Management", "Business", "Statistics", "Logistics"],
  "BS Entrepreneurship": ["Business", "Entrepreneurship", "Management", "Finance", "Marketing"],
  "BS Office Administration": ["Office", "Business", "Management", "Communication", "Administration"],
  "BS Real Estate Management": ["Real Estate", "Business", "Finance", "Law", "Property"],
  "BS Customs Administration": ["Customs", "Business", "Trade", "Law", "Logistics"],
  "BS Economics": ["Economics", "Mathematics", "Statistics"],
  "BS Hotel and Restaurant Management": ["Hospitality", "Tourism", "Culinary", "Business"],
  "BS Tourism Management": ["Tourism", "Hospitality", "Business"],
  "AB Anthropology": ["Anthropology", "Sociology", "Culture", "History", "Social Studies"],
  "AB Broadcasting": ["Broadcasting", "Media", "Communication", "Journalism", "English"],
  "AB Communication": ["Journalism", "English", "Communication", "Media"],
  "AB Mass Communication": ["Communication", "Media", "Journalism", "English", "Writing"],
  "BS Development Communication": ["Communication", "Development", "Community", "Journalism", "English"],
  "AB Economics": ["Economics", "Mathematics", "Statistics", "Social Studies", "History"],
  "AB English": ["English", "Literature", "Journalism"],
  "AB Filipino": ["Filipino", "Language", "Literature", "Linguistics", "Culture"],
  "AB History": ["History", "Social Studies", "Filipino"],
  "AB Islamic Studies": ["Islamic", "Religion", "Arabic", "History", "Culture"],
  "AB Journalism": ["Journalism", "Writing", "English", "Media", "Research"],
  "AB Linguistics": ["Linguistics", "Language", "Filipino", "English", "Grammar"],
  "AB Literature": ["Literature", "English", "Filipino", "Writing", "Reading"],
  "AB Philosophy": ["Philosophy", "Logic", "Ethics", "History", "Reading"],
  "AB Political Science": ["Political", "History", "Social Studies", "Filipino"],
  "AB Psychology": ["Psychology", "Biology", "Science", "Statistics"],
  "BS Psychology": ["Psychology", "Biology", "Statistics", "Science", "Counseling"],
  "AB Sociology": ["Sociology", "Social Studies", "Research", "Statistics", "Community"],
  "BS Community Development": ["Community", "Development", "Social Studies", "Sociology", "Research"],
  "BS Criminology": ["Criminology", "Law", "Criminal", "Forensic", "Sociology"],
  "BS Foreign Service": ["Foreign Service", "Diplomacy", "International", "Politics", "Language"],
  "BS International Studies": ["International", "Politics", "History", "Economics", "Culture"],
  "Bachelor of Public Administration": ["Public Administration", "Government", "Management", "Policy", "Law"],
  "BS Public Safety": ["Public Safety", "Criminology", "Law", "Emergency", "Security"],
  "BS Social Work": ["Social Studies", "Sociology", "Psychology"],
  "Bachelor of Fine Arts Major in Industrial Design": ["Design", "Arts", "Drawing", "Industrial", "Materials"],
  "Bachelor of Fine Arts Major in Painting": ["Painting", "Arts", "Drawing", "Color", "Fine Arts"],
  "Bachelor of Fine Arts Major in Sculpture": ["Sculpture", "Arts", "Drawing", "Materials", "Design"],
  "Bachelor of Fine Arts Major in Visual Communication": ["Visual", "Communication", "Design", "Arts", "Graphics"],
  "Bachelor of Library and Information Science": ["Library", "Information Science", "Research", "ICT", "Reading"],
  "BS Marine Transportation": ["Navigation", "Mathematics", "Physics", "Maritime", "Geography"],
  "Bachelor of Physical Education": ["Physical Education", "Sports", "Health", "Anatomy", "Education"],
  "Bachelor in Elementary Education": ["Education", "English", "Filipino", "Mathematics"],
  "Bachelor in Secondary Education": ["Education", "English", "Filipino", "Mathematics"],
};

// ---------------------------------------------------------------------------
// Stage implementations
// ---------------------------------------------------------------------------

/**
 * Stage 1 — Track-Strand Eligibility (DepEd DO No. 36, s. 2016).
 * Hard gate: if the student's SHS track is "Not Aligned" with the
 * program per CHED admission guidance, the recommendation is conditional.
 */
function stage1TrackEligibility(
  input: PredictionInput,
  program: string
): StageResult {
  const align = computeChedTrackAlignment(input.track, program);
  const info = getChedInfo(program);
  const passed = align.status !== "Not Aligned";
  return {
    stage: 1,
    name: "Track-Strand Eligibility",
    reference: "DepEd DO No. 36, s. 2016",
    referenceLabel: "SHS Track-Strand to Program mapping",
    score: align.score,
    weight: 0.30,
    contribution: align.score * 0.30,
    isGate: true,
    passed,
    rationale:
      align.status === "Aligned"
        ? `Your ${input.track} track is directly listed by CHED as aligned with ${program}. Admission eligibility is satisfied.`
        : align.status === "Adjacent"
        ? `Your ${input.track} track is in the same learning domain as the program's CHED-listed aligned tracks (${info.alignedTracks.join(", ")}). Eligible, but with bridging coursework likely.`
        : `Your ${input.track} track is not in CHED's aligned-track list for ${program} (${info.alignedTracks.join(", ")}). Admission would require additional bridging subjects.`,
    components: [
      { label: "Student track", value: input.track, raw: 0 },
      { label: "CHED-aligned tracks", value: info.alignedTracks.join(", "), raw: 0 },
      { label: "Alignment status", value: align.status, raw: align.score },
    ],
  };
}

/**
 * Stage 2 — OBE Program Outcomes Readiness (CMO No. 46, s. 2012).
 * Each program's CMO defines program outcomes (what graduates must be
 * able to do). We approximate readiness by measuring the student's
 * proficiency in the CHED-listed related subjects for that program.
 * A subject grade ≥85 is considered "demonstrating the outcome";
 * 80-84 "developing"; <80 "needs preparation".
 */
function stage2ObeReadiness(
  input: PredictionInput,
  program: string
): StageResult {
  const info = getChedInfo(program);
  const subjects = info.relatedSubjects;
  const perSubject = subjects.map((subj) => {
    const grade = resolveSubjectGrade(subj, input);
    const score =
      grade == null
        ? 0
        : grade >= 90
        ? 100
        : grade >= 85
        ? 90
        : grade >= 80
        ? 75
        : grade >= 75
        ? 55
        : 30;
    return { subject: subj, grade: grade ?? 0, score };
  });
  const avg =
    perSubject.length > 0
      ? perSubject.reduce((s, x) => s + x.score, 0) / perSubject.length
      : 0;
  return {
    stage: 2,
    name: "OBE Program Outcomes Readiness",
    reference: "CMO No. 46, s. 2012",
    referenceLabel: "Outcomes-Based Education (OBE) framework",
    score: Math.round(avg),
    weight: 0.25,
    contribution: Math.round(avg) * 0.25,
    isGate: false,
    passed: true,
    rationale:
      `Per OBE, each CMO defines program outcomes the graduate must demonstrate. ` +
      `We measure your demonstrated proficiency in the ${subjects.length} CHED-listed related subjects ` +
      `(${subjects.join(", ")}). Average readiness: ${Math.round(avg)}%.`,
    components: perSubject.map((s) => ({
      label: s.subject,
      value: s.grade ? `${s.grade} → ${s.score}` : "not taken → 0",
      raw: s.score,
    })),
  };
}

/**
 * Stage 3 — PQF Level 6 Academic Rigor (CMO No. 23, s. 2016).
 * All baccalaureate degrees are PQF Level 6 ("applied and practical
 * understanding"). Highly rigorous programs (5-year, board-gated) demand
 * a higher GWA per CHED admission guidance. We compare the student's GWA
 * against the program's rigor tier.
 */
function stage3PqfRigor(
  input: PredictionInput,
  program: string
): StageResult {
  const tier = getRigorTier(program);
  const thr = tier.gwaThreshold;
  let score: number;
  if (input.gwa >= thr + 5) score = 100;
  else if (input.gwa >= thr) score = 85 + (input.gwa - thr) * 3; // 85..100
  else if (input.gwa >= thr - 5) score = 60 + (input.gwa - (thr - 5)) * 5; // 60..85
  else score = Math.max(20, 60 - (thr - 5 - input.gwa) * 4);
  score = Math.max(0, Math.min(100, Math.round(score)));
  return {
    stage: 3,
    name: "PQF Level 6 Academic Rigor",
    reference: "CMO No. 23, s. 2016",
    referenceLabel: "Philippine Qualifications Framework (PQF)",
    score,
    weight: 0.15,
    contribution: score * 0.15,
    isGate: false,
    passed: true,
    rationale:
      `All baccalaureates are PQF Level 6. ${program} is classified as "${tier.label}" ` +
      `with a CHED-aligned GWA benchmark of ≥${thr}. Your GWA of ${input.gwa} ` +
      `${input.gwa >= thr ? "meets" : "is below"} this benchmark.`,
    components: [
      { label: "Your GWA", value: String(input.gwa), raw: input.gwa },
      { label: "Rigor tier", value: tier.label, raw: 0 },
      { label: "GWA benchmark", value: `≥ ${thr}`, raw: thr },
      { label: "Stage score", value: `${score} / 100`, raw: score },
    ],
  };
}

/**
 * Stage 4 — Subject-Specific Compliance (program-specific CMO).
 * Each program's CMO lists the SHS subjects considered "related/required".
 * We verify the student has taken each one and meets a program-tier
 * benchmark (high-rigor: ≥83, rigorous: ≥80, standard: ≥78).
 */
function stage4SubjectCompliance(
  input: PredictionInput,
  program: string
): StageResult {
  const info = getChedInfo(program);
  const tier = getRigorTier(program);
  const benchmark =
    tier.tier === "high" ? 83 : tier.tier === "rigorous" ? 80 : 78;
  const perSubject = info.relatedSubjects.map((subj) => {
    const grade = resolveSubjectGrade(subj, input);
    const met = grade != null && grade >= benchmark;
    return { subject: subj, grade: grade ?? 0, met, required: true };
  });
  const metCount = perSubject.filter((s) => s.met).length;
  const ratio =
    perSubject.length > 0 ? (metCount / perSubject.length) * 100 : 0;
  return {
    stage: 4,
    name: "Subject-Specific Compliance",
    reference: info.cmo,
    referenceLabel: info.cmoTitle,
    score: Math.round(ratio),
    weight: 0.20,
    contribution: Math.round(ratio) * 0.20,
    isGate: false,
    passed: true,
    rationale:
      `${info.cmo} lists ${info.relatedSubjects.length} related SHS subjects for ${program}. ` +
      `You meet the benchmark (≥${benchmark}) in ${metCount} of ${info.relatedSubjects.length}.`,
    components: perSubject.map((s) => ({
      label: s.subject,
      value: s.grade ? `${s.grade} ${s.met ? "✓" : "✗"}` : "not taken ✗",
      raw: s.met ? 100 : s.grade ? 50 : 0,
    })),
  };
}

/**
 * Stage 5 — Curriculum Coherence (CMO No. 38, s. 2021 — ETEEAP).
 * ETEEAP credits demonstrated prior learning. We apply the same
 * philosophy: if the student's specialized or custom subjects show
 * continuity with the program's first-year curriculum, we award bonus
 * readiness. This rewards students whose SHS specialization already
 * engages the program's domain.
 */
function stage5CurriculumCoherence(
  input: PredictionInput,
  program: string
): StageResult {
  const hints = COHERENCE_HINTS[program] || [];
  const custom = (input.customSubjects || []).filter(
    (c) => c && c.name && typeof c.grade === "number"
  );
  let matched = 0;
  let matchedNames: string[] = [];
  let totalGradeOfMatched = 0;
  for (const c of custom) {
    const cname = c.name.toLowerCase();
    const hit = hints.find((h) => {
      const hl = h.toLowerCase();
      return hl.includes(cname) || cname.includes(hl);
    });
    if (hit) {
      matched++;
      matchedNames.push(c.name);
      totalGradeOfMatched += c.grade;
    }
  }
  // Also count strong specialized subjects grade as a partial signal
  const specGrade = input.specializedSubjects;
  const specBonus = specGrade >= 88 ? 25 : specGrade >= 80 ? 15 : 5;

  // Base from matched hints (each hint can contribute up to ~25 pts)
  const hintBase =
    hints.length === 0
      ? 50
      : Math.min(75, (matched / Math.max(1, hints.length)) * 75 + (matched > 0 ? 15 : 0));
  const avgGradeOfMatched =
    matched > 0 ? totalGradeOfMatched / matched : 0;
  const gradeBoost = matched > 0 ? (avgGradeOfMatched >= 85 ? 10 : 0) : 0;

  const score = Math.max(0, Math.min(100, Math.round(hintBase + specBonus + gradeBoost)));

  return {
    stage: 5,
    name: "Curriculum Coherence (Prior Learning)",
    reference: "CMO No. 38, s. 2021",
    referenceLabel: "ETEEAP — Expanded Tertiary Education Equivalency",
    score,
    weight: 0.10,
    contribution: score * 0.10,
    isGate: false,
    passed: true,
    rationale:
      matched > 0
        ? `Your prior learning in ${matchedNames.join(", ")} shows direct continuity with ${program}'s ` +
          `first-year curriculum. ETEEAP-aligned credit recognition applies.`
        : hints.length === 0
        ? `No specific prior-learning mapping is published for ${program}. A neutral baseline is applied.`
        : `Your specialized subjects don't directly map to ${program}'s core curriculum. ` +
          `A baseline coherence score is applied; consider electives in: ${hints.slice(0, 3).join(", ")}.`,
    components: [
      { label: "Coherence hints", value: hints.join(", ") || "—", raw: 0 },
      {
        label: "Matched prior learning",
        value: matchedNames.join(", ") || "none",
        raw: matched,
      },
      {
        label: "Specialized subjects grade",
        value: `${specGrade} (+${specBonus})`,
        raw: specGrade,
      },
      { label: "Stage score", value: `${score} / 100`, raw: score },
    ],
  };
}

// ---------------------------------------------------------------------------
// Top-level entry point
// ---------------------------------------------------------------------------

/**
 * Run the full 5-stage CHED-derived algorithm for a (student, program) pair.
 * Returns per-stage scores, weighted contributions, and an overall score.
 */
export function runChedAlgorithm(
  input: PredictionInput,
  program: string
): ChedAlgorithmResult {
  const s1 = stage1TrackEligibility(input, program);
  const s2 = stage2ObeReadiness(input, program);
  const s3 = stage3PqfRigor(input, program);
  const s4 = stage4SubjectCompliance(input, program);
  const s5 = stage5CurriculumCoherence(input, program);

  const stages = [s1, s2, s3, s4, s5];
  const overallScore = Math.round(
    stages.reduce((sum, s) => sum + s.contribution, 0)
  );

  const eligibility: ChedAlgorithmResult["eligibility"] =
    !s1.passed
      ? "Not Eligible"
      : s1.score < 100 && overallScore < 70
      ? "Conditional"
      : "Eligible";

  return {
    overallScore,
    stages,
    eligibility,
    methodology:
      "PathOptima CHED-Aligned Recommendation Methodology v1.0 — " +
      "our institution's 5-stage scoring algorithm operationalizing CHED's " +
      "OBE framework (CMO 46 s.2012), PQF (CMO 23 s.2016), GEC (CMO 20 s.2013), " +
      "the DepEd SHS track-strand mapping (DO 36 s.2016), program-specific " +
      "CMOs, and ETEEAP prior-learning recognition (CMO 38 s.2021).",
    references: [
      {
        cmo: "CMO No. 46, s. 2012",
        title: "Policy-Standard to Enhance Quality Assurance (OBE) in PH HEIs",
        usage: "Stage 2 — OBE Program Outcomes Readiness",
      },
      {
        cmo: "CMO No. 23, s. 2016",
        title: "Policies, Standards and Guidelines for the PQF",
        usage: "Stage 3 — PQF Level 6 Academic Rigor",
      },
      {
        cmo: "CMO No. 20, s. 2013",
        title: "General Education Curriculum (GEC)",
        usage: "Underlying foundation for all baccalaureate readiness",
      },
      {
        cmo: "DepEd DO No. 36, s. 2016",
        title: "Senior High School tracks and strands",
        usage: "Stage 1 — Track-Strand Eligibility",
      },
      {
        cmo: getChedInfo(program).cmo,
        title: getChedInfo(program).cmoTitle,
        usage: "Stage 4 — Subject-Specific Compliance for this program",
      },
      {
        cmo: "CMO No. 38, s. 2021",
        title: "ETEEAP — Expanded Tertiary Education Equivalency and Accreditation",
        usage: "Stage 5 — Curriculum Coherence (prior-learning recognition)",
      },
    ],
    version: "v1.0",
  };
}

/** Convenience: list every CHED-recognized program in this algorithm's scope. */
export function getChedAlgorithmPrograms(): string[] {
  return Object.keys(CHED_PROGRAM_INFO);
}

/** Re-exports for UI convenience. */
export { normalizeTrack, getChedInfo, CHED_PROGRAM_INFO };
