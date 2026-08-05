/**
 * PathOptima Multi-Dimensional Student Profile (v1.0)
 * =====================================================================
 *
 * Academic grades answer "CAN the student succeed in this program?"
 * This module answers the other two questions that matter equally:
 *
 *   1. Will they WANT to?      → RIASEC interests + career goals
 *   2. Are they naturally      → Self-assessed strengths + work values
 *      SUITED to it?
 *
 * The profile is collected through a 4-step evaluation wizard that
 * pops up before recommendation generation:
 *
 *   Step 1 — RIASEC Interest Inventory (Holland Code, same model as
 *            DepEd's National Career Assessment Examination / NCAE).
 *            6 Likert-scale items, one per RIASEC dimension.
 *   Step 2 — Career Goals (3 scenario-based questions mapping to
 *            career clusters).
 *   Step 3 — Strengths Self-Assessment (6 self-rated dimensions, 1-10).
 *   Step 4 — Work Values (rank/pick top 3 from 5 values).
 *
 * The resulting profile is scored against each program's target
 * profile (RIASEC code, career clusters, key strengths, work values)
 * to produce a 0-100 "Interest & Aptitude Fit" score. This score is
 * blended with the CHED academic-readiness score and the ML model's
 * statistical confidence in service.ts.
 */

// ---------------------------------------------------------------------------
// Core types
// ---------------------------------------------------------------------------

/** Holland RIASEC dimensions. */
export type RiasecDimension = "R" | "I" | "A" | "S" | "E" | "C";

/** Self-assessed strength dimensions (1-10 scale). */
export type StrengthDimension =
  | "analytical"
  | "creative"
  | "interpersonal"
  | "technical"
  | "leadership"
  | "communication";

/** Work value identifiers. */
export type WorkValueId =
  | "income"
  | "stability"
  | "impact"
  | "autonomy"
  | "balance";

/** Career cluster identifiers. */
export type CareerClusterId =
  | "tech"
  | "business"
  | "health"
  | "education"
  | "arts"
  | "law"
  | "engineering"
  | "science";

/** The full multi-dimensional student profile, stored as JSON. */
export type InterestProfile = {
  /** RIASEC dimension scores, each 0-100. */
  riasec: Record<RiasecDimension, number>;
  /** Career clusters the student aspires to (from the 3 scenario questions). */
  careerGoals: CareerClusterId[];
  /** Self-rated strengths, each 1-10. */
  strengths: Record<StrengthDimension, number>;
  /** Work values the student prioritized (top selections). */
  workValues: WorkValueId[];
  /** ISO timestamp of when the profile was last completed. */
  completedAt: string;
};

/** Per-program target profile for scoring. */
export type ProgramProfile = {
  /** Top-3 RIASEC code, most important first. */
  riasecCode: RiasecDimension[];
  /** Career clusters this program leads into. */
  careerClusters: CareerClusterId[];
  /** Key strengths this program demands (top 3). */
  keyStrengths: StrengthDimension[];
  /** Work values this program's careers typically satisfy. */
  workValues: WorkValueId[];
};

/** Result of matching a student profile against a program. */
export type ProfileMatchResult = {
  /** Overall interest & aptitude fit, 0-100. */
  overallScore: number;
  /** RIASEC interest alignment, 0-100. */
  riasecScore: number;
  /** Career-goals alignment, 0-100. */
  careerGoalsScore: number;
  /** Strengths alignment, 0-100. */
  strengthsScore: number;
  /** Work-values alignment, 0-100. */
  workValuesScore: number;
  /** Student's top-3 RIASEC dimensions (sorted desc). */
  studentRiasecTop3: RiasecDimension[];
  /** Program's RIASEC code for display. */
  programRiasecCode: RiasecDimension[];
  /** Human-readable summary. */
  summary: string;
  /** Per-component breakdown for UI display. */
  components: { label: string; value: string; raw: number }[];
};

// ---------------------------------------------------------------------------
// Question definitions (consumed by the wizard UI)
// ---------------------------------------------------------------------------

/** Likert scale shared by RIASEC questions. */
export const RIASEC_SCALE = [
  { value: 0, label: "Strongly Disagree" },
  { value: 25, label: "Disagree" },
  { value: 50, label: "Neutral" },
  { value: 75, label: "Agree" },
  { value: 100, label: "Strongly Agree" },
] as const;

/** 6 RIASEC questions — one per dimension. */
export const RIASEC_QUESTIONS: {
  id: string;
  dimension: RiasecDimension;
  text: string;
}[] = [
  {
    id: "r1",
    dimension: "R",
    text: "I enjoy working with tools, machines, electronics, or building and fixing things with my hands.",
  },
  {
    id: "i1",
    dimension: "I",
    text: "I like analyzing complex problems, investigating how things work, and conducting research.",
  },
  {
    id: "a1",
    dimension: "A",
    text: "I express myself through art, music, writing, design, or other creative pursuits.",
  },
  {
    id: "s1",
    dimension: "S",
    text: "I enjoy helping, teaching, mentoring, and supporting other people.",
  },
  {
    id: "e1",
    dimension: "E",
    text: "I like leading teams, persuading others, organizing projects, and turning ideas into ventures.",
  },
  {
    id: "c1",
    dimension: "C",
    text: "I prefer organized, structured, detail-oriented work with clear systems, data, and procedures.",
  },
];

/** RIASEC dimension metadata for display. */
export const RIASEC_META: Record<
  RiasecDimension,
  { name: string; full: string; color: string; icon: string }
> = {
  R: { name: "Realistic", full: "Hands-on · Technical · Mechanical", color: "#C44521", icon: "🔧" },
  I: { name: "Investigative", full: "Analytical · Scientific · Research", color: "#6B4A2B", icon: "🔬" },
  A: { name: "Artistic", full: "Creative · Design · Expression", color: "#E89B3C", icon: "🎨" },
  S: { name: "Social", full: "Teaching · Helping · Counseling", color: "#95271D", icon: "🤝" },
  E: { name: "Enterprising", full: "Leadership · Persuasion · Business", color: "#D4A537", icon: "📊" },
  C: { name: "Conventional", full: "Organized · Data · Detail-oriented", color: "#B33B2A", icon: "📋" },
};

/** Career cluster metadata. */
export const CAREER_CLUSTERS: Record<
  CareerClusterId,
  { name: string; description: string }
> = {
  tech: { name: "Technology & Innovation", description: "Software, AI, data, digital products" },
  business: { name: "Business & Entrepreneurship", description: "Management, finance, marketing, ventures" },
  health: { name: "Healthcare & Life Sciences", description: "Medicine, nursing, pharmacy, wellness" },
  education: { name: "Education & Social Service", description: "Teaching, counseling, community work" },
  arts: { name: "Arts, Media & Communication", description: "Design, writing, film, journalism" },
  law: { name: "Law, Government & Public Service", description: "Law, politics, governance, advocacy" },
  engineering: { name: "Engineering & Infrastructure", description: "Civil, mechanical, electrical, architecture" },
  science: { name: "Science & Research", description: "Biology, chemistry, physics, mathematics" },
};

/** Career-goal scenario questions. Each option maps to a career cluster. */
export const CAREER_GOAL_QUESTIONS: {
  id: string;
  question: string;
  options: { id: CareerClusterId; label: string; description: string }[];
}[] = [
  {
    id: "cg1",
    question: "Which kind of work environment excites you the most?",
    options: [
      { id: "tech", label: "A tech lab or startup", description: "Building software, apps, and digital systems" },
      { id: "business", label: "A business office or venture", description: "Running operations, finance, or a company" },
      { id: "health", label: "A hospital or clinic", description: "Caring for patients and advancing health" },
      { id: "arts", label: "A creative studio", description: "Designing, writing, or producing media" },
      { id: "engineering", label: "A field site or workshop", description: "Constructing, building, or engineering" },
      { id: "education", label: "A school or community center", description: "Teaching, mentoring, or social work" },
    ],
  },
  {
    id: "cg2",
    question: "What kind of problems do you most want to solve?",
    options: [
      { id: "science", label: "Scientific & research puzzles", description: "Discovering how the natural world works" },
      { id: "tech", label: "Technical & digital challenges", description: "Coding, automating, and optimizing systems" },
      { id: "law", label: "Social & legal issues", description: "Justice, policy, and public service" },
      { id: "business", label: "Business & market problems", description: "Strategy, growth, and economic value" },
      { id: "health", label: "Health & wellness problems", description: "Diagnosing, treating, and preventing" },
      { id: "arts", label: "Creative & communication challenges", description: "Storytelling, design, and expression" },
    ],
  },
  {
    id: "cg3",
    question: "Where do you see yourself 5 years after graduation?",
    options: [
      { id: "tech", label: "Building innovative tech products", description: "Software engineer, data scientist, developer" },
      { id: "business", label: "Leading a business or startup", description: "Manager, entrepreneur, consultant" },
      { id: "health", label: "Working in healthcare", description: "Nurse, pharmacist, medical technologist" },
      { id: "education", label: "Teaching or counseling", description: "Educator, guidance counselor, social worker" },
      { id: "law", label: "In law or public service", description: "Lawyer, public servant, policy analyst" },
      { id: "engineering", label: "Engineering large projects", description: "Engineer, architect, project lead" },
    ],
  },
];

/** Strength dimension metadata. */
export const STRENGTH_DIMENSIONS: {
  id: StrengthDimension;
  label: string;
  description: string;
}[] = [
  { id: "analytical", label: "Analytical Thinking", description: "Logic, problem-solving, data analysis" },
  { id: "creative", label: "Creativity & Design", description: "Original ideas, visual thinking, innovation" },
  { id: "interpersonal", label: "Working with People", description: "Empathy, teamwork, relationship-building" },
  { id: "technical", label: "Technical & Hands-on", description: "Tools, machines, coding, building" },
  { id: "leadership", label: "Leadership & Initiative", description: "Decision-making, organizing, motivating" },
  { id: "communication", label: "Communication", description: "Writing, speaking, presenting clearly" },
];

/** Work value metadata. */
export const WORK_VALUES: {
  id: WorkValueId;
  label: string;
  description: string;
}[] = [
  { id: "income", label: "High Income", description: "Earning potential and financial reward" },
  { id: "stability", label: "Job Stability", description: "Security, steady demand, long-term prospects" },
  { id: "impact", label: "Making an Impact", description: "Helping people and contributing to society" },
  { id: "autonomy", label: "Autonomy", description: "Independence, flexibility, self-direction" },
  { id: "balance", label: "Work-Life Balance", description: "Reasonable hours, personal time, low stress" },
];

// ---------------------------------------------------------------------------
// Per-program target profiles
// ---------------------------------------------------------------------------

export const PROGRAM_PROFILES: Record<string, ProgramProfile> = {
  "BS Aeronautical Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "tech"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Ceramic Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["stability", "income", "autonomy"],
  },
  "BS Chemical Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Civil Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Computer Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "tech"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Electrical Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Electronics and Communications Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "tech"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Geodetic Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Geological Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Industrial Engineering": {
    riasecCode: ["I", "C", "E"],
    careerClusters: ["engineering", "business"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Marine Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering"],
    keyStrengths: ["technical", "analytical", "leadership"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Materials Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Mechanical Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Metallurgical Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Mining Engineering": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Petroleum Engineering": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["engineering", "science"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Sanitary Engineering": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["engineering", "health"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["impact", "stability", "income"],
  },
  "BS Architecture": {
    riasecCode: ["A", "R", "I"],
    careerClusters: ["engineering", "arts"],
    keyStrengths: ["creative", "analytical", "technical"],
    workValues: ["income", "autonomy", "impact"],
  },
  "BS Interior Design": {
    riasecCode: ["A", "R", "I"],
    careerClusters: ["arts", "engineering"],
    keyStrengths: ["creative", "analytical", "technical"],
    workValues: ["autonomy", "income", "balance"],
  },
  "BS Computer Science": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["tech"],
    keyStrengths: ["analytical", "technical", "creative"],
    workValues: ["income", "autonomy", "balance"],
  },
  "BS Information Systems": {
    riasecCode: ["I", "C", "E"],
    careerClusters: ["tech", "business"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "autonomy", "balance"],
  },
  "BS Information Technology": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["tech"],
    keyStrengths: ["technical", "analytical", "communication"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Mathematics": {
    riasecCode: ["I", "C", "A"],
    careerClusters: ["science", "tech"],
    keyStrengths: ["analytical", "technical", "creative"],
    workValues: ["autonomy", "income", "stability"],
  },
  "BS Applied Mathematics": {
    riasecCode: ["I", "C", "A"],
    careerClusters: ["science", "tech", "business"],
    keyStrengths: ["analytical", "technical", "creative"],
    workValues: ["income", "autonomy", "stability"],
  },
  "BS Statistics": {
    riasecCode: ["I", "C", "A"],
    careerClusters: ["science", "business", "tech"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Biology": {
    riasecCode: ["I", "R", "A"],
    careerClusters: ["science", "health"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "BS Molecular Biology": {
    riasecCode: ["I", "R", "A"],
    careerClusters: ["science", "health"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "BS Chemistry": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "stability", "impact"],
  },
  "BS Physics": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science", "tech"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "BS Applied Physics": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science", "tech"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "BS Environmental Science": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["science", "health"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["impact", "autonomy", "stability"],
  },
  "BS Geology": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science", "engineering"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["autonomy", "income", "stability"],
  },
  "BS Forensic Science": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science", "law"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Agriculture": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Agribusiness": {
    riasecCode: ["E", "I", "C"],
    careerClusters: ["business", "science"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "impact", "autonomy"],
  },
  "BS Agroforestry": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "interpersonal", "technical"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Fisheries": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Forestry": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Food Technology": {
    riasecCode: ["I", "R", "C"],
    careerClusters: ["science", "business"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["stability", "income", "impact"],
  },
  "BS Nursing": {
    riasecCode: ["S", "I", "R"],
    careerClusters: ["health"],
    keyStrengths: ["interpersonal", "analytical", "communication"],
    workValues: ["stability", "impact", "balance"],
  },
  "BS Medical Technology": {
    riasecCode: ["I", "S", "R"],
    careerClusters: ["health", "science"],
    keyStrengths: ["analytical", "interpersonal", "technical"],
    workValues: ["stability", "impact", "income"],
  },
  "BS Pharmacy": {
    riasecCode: ["I", "S", "C"],
    careerClusters: ["health", "science"],
    keyStrengths: ["analytical", "interpersonal", "technical"],
    workValues: ["stability", "income", "impact"],
  },
  "BS Midwifery": {
    riasecCode: ["S", "I", "R"],
    careerClusters: ["health", "education"],
    keyStrengths: ["interpersonal", "analytical", "communication"],
    workValues: ["impact", "stability", "balance"],
  },
  "BS Nutrition and Dietetics": {
    riasecCode: ["I", "S", "C"],
    careerClusters: ["health", "science"],
    keyStrengths: ["analytical", "interpersonal", "communication"],
    workValues: ["impact", "stability", "balance"],
  },
  "BS Occupational Therapy": {
    riasecCode: ["S", "I", "R"],
    careerClusters: ["health", "education"],
    keyStrengths: ["interpersonal", "analytical", "communication"],
    workValues: ["impact", "stability", "balance"],
  },
  "BS Physical Therapy": {
    riasecCode: ["S", "I", "R"],
    careerClusters: ["health"],
    keyStrengths: ["interpersonal", "analytical", "technical"],
    workValues: ["impact", "stability", "income"],
  },
  "BS Radiologic Technology": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["health", "science"],
    keyStrengths: ["analytical", "technical", "interpersonal"],
    workValues: ["stability", "income", "impact"],
  },
  "BS Respiratory Therapy": {
    riasecCode: ["S", "I", "R"],
    careerClusters: ["health"],
    keyStrengths: ["interpersonal", "analytical", "technical"],
    workValues: ["stability", "impact", "income"],
  },
  "BS Speech-Language Pathology": {
    riasecCode: ["S", "I", "A"],
    careerClusters: ["health", "education"],
    keyStrengths: ["interpersonal", "communication", "analytical"],
    workValues: ["impact", "stability", "balance"],
  },
  "BS Sports Science": {
    riasecCode: ["R", "I", "S"],
    careerClusters: ["health", "science"],
    keyStrengths: ["technical", "analytical", "interpersonal"],
    workValues: ["balance", "income", "impact"],
  },
  "BS Accountancy": {
    riasecCode: ["C", "E", "I"],
    careerClusters: ["business"],
    keyStrengths: ["analytical", "technical", "leadership"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Accounting Technology": {
    riasecCode: ["C", "I", "E"],
    careerClusters: ["business"],
    keyStrengths: ["analytical", "technical", "communication"],
    workValues: ["stability", "income", "balance"],
  },
  "BS Business Administration": {
    riasecCode: ["E", "C", "S"],
    careerClusters: ["business"],
    keyStrengths: ["leadership", "communication", "interpersonal"],
    workValues: ["income", "autonomy", "balance"],
  },
  "BS Business Administration Major in Business Economics": {
    riasecCode: ["I", "E", "C"],
    careerClusters: ["business", "science"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "impact", "autonomy"],
  },
  "BS Business Administration Major in Financial Management": {
    riasecCode: ["C", "E", "I"],
    careerClusters: ["business"],
    keyStrengths: ["analytical", "leadership", "technical"],
    workValues: ["income", "stability", "autonomy"],
  },
  "BS Business Administration Major in Human Resource Development": {
    riasecCode: ["S", "E", "C"],
    careerClusters: ["business"],
    keyStrengths: ["interpersonal", "communication", "leadership"],
    workValues: ["stability", "income", "impact"],
  },
  "BS Business Administration Major in Marketing Management": {
    riasecCode: ["E", "S", "C"],
    careerClusters: ["business", "arts"],
    keyStrengths: ["leadership", "communication", "creative"],
    workValues: ["income", "autonomy", "balance"],
  },
  "BS Business Administration Major in Operations Management": {
    riasecCode: ["C", "E", "I"],
    careerClusters: ["business", "engineering"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "stability", "impact"],
  },
  "BS Entrepreneurship": {
    riasecCode: ["E", "I", "C"],
    careerClusters: ["business"],
    keyStrengths: ["leadership", "creative", "communication"],
    workValues: ["autonomy", "income", "impact"],
  },
  "BS Office Administration": {
    riasecCode: ["C", "S", "E"],
    careerClusters: ["business"],
    keyStrengths: ["communication", "interpersonal", "technical"],
    workValues: ["stability", "balance", "income"],
  },
  "BS Real Estate Management": {
    riasecCode: ["E", "C", "S"],
    careerClusters: ["business", "law"],
    keyStrengths: ["communication", "leadership", "analytical"],
    workValues: ["income", "autonomy", "stability"],
  },
  "BS Customs Administration": {
    riasecCode: ["C", "E", "I"],
    careerClusters: ["business", "law"],
    keyStrengths: ["analytical", "communication", "leadership"],
    workValues: ["stability", "income", "autonomy"],
  },
  "BS Economics": {
    riasecCode: ["I", "E", "C"],
    careerClusters: ["business", "science"],
    keyStrengths: ["analytical", "leadership", "communication"],
    workValues: ["income", "impact", "autonomy"],
  },
  "BS Hotel and Restaurant Management": {
    riasecCode: ["S", "E", "C"],
    careerClusters: ["business"],
    keyStrengths: ["interpersonal", "communication", "leadership"],
    workValues: ["stability", "balance", "income"],
  },
  "BS Tourism Management": {
    riasecCode: ["S", "E", "C"],
    careerClusters: ["business"],
    keyStrengths: ["interpersonal", "communication", "leadership"],
    workValues: ["stability", "balance", "income"],
  },
  "AB Anthropology": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "communication", "interpersonal"],
    workValues: ["impact", "autonomy", "stability"],
  },
  "AB Broadcasting": {
    riasecCode: ["A", "E", "S"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["communication", "creative", "interpersonal"],
    workValues: ["autonomy", "impact", "income"],
  },
  "AB Communication": {
    riasecCode: ["A", "S", "E"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["communication", "creative", "interpersonal"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "AB Mass Communication": {
    riasecCode: ["A", "S", "E"],
    careerClusters: ["arts", "business"],
    keyStrengths: ["communication", "creative", "interpersonal"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "BS Development Communication": {
    riasecCode: ["S", "A", "I"],
    careerClusters: ["arts", "education", "health"],
    keyStrengths: ["communication", "interpersonal", "creative"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "AB Economics": {
    riasecCode: ["I", "E", "C"],
    careerClusters: ["business", "law", "science"],
    keyStrengths: ["analytical", "communication", "leadership"],
    workValues: ["income", "impact", "autonomy"],
  },
  "AB English": {
    riasecCode: ["A", "S", "I"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["communication", "creative", "analytical"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "AB Filipino": {
    riasecCode: ["A", "S", "I"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["communication", "creative", "analytical"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "AB History": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["education", "law"],
    keyStrengths: ["analytical", "communication", "creative"],
    workValues: ["autonomy", "stability", "impact"],
  },
  "AB Islamic Studies": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["education", "law"],
    keyStrengths: ["communication", "analytical", "interpersonal"],
    workValues: ["impact", "autonomy", "stability"],
  },
  "AB Journalism": {
    riasecCode: ["A", "I", "E"],
    careerClusters: ["arts", "education", "law"],
    keyStrengths: ["communication", "creative", "analytical"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "AB Linguistics": {
    riasecCode: ["I", "A", "C"],
    careerClusters: ["science", "arts", "education"],
    keyStrengths: ["analytical", "communication", "creative"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "AB Literature": {
    riasecCode: ["A", "I", "S"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["communication", "creative", "analytical"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "AB Philosophy": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["law", "education"],
    keyStrengths: ["analytical", "communication", "creative"],
    workValues: ["autonomy", "impact", "stability"],
  },
  "AB Political Science": {
    riasecCode: ["S", "E", "I"],
    careerClusters: ["law"],
    keyStrengths: ["communication", "leadership", "analytical"],
    workValues: ["impact", "income", "stability"],
  },
  "AB Psychology": {
    riasecCode: ["S", "I", "A"],
    careerClusters: ["health", "education"],
    keyStrengths: ["interpersonal", "analytical", "communication"],
    workValues: ["impact", "balance", "stability"],
  },
  "BS Psychology": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["health", "science", "education"],
    keyStrengths: ["analytical", "interpersonal", "communication"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "AB Sociology": {
    riasecCode: ["I", "S", "A"],
    careerClusters: ["science", "education"],
    keyStrengths: ["analytical", "communication", "interpersonal"],
    workValues: ["impact", "autonomy", "stability"],
  },
  "BS Community Development": {
    riasecCode: ["S", "I", "E"],
    careerClusters: ["education", "health"],
    keyStrengths: ["interpersonal", "communication", "leadership"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Criminology": {
    riasecCode: ["I", "R", "S"],
    careerClusters: ["law", "health"],
    keyStrengths: ["analytical", "interpersonal", "leadership"],
    workValues: ["stability", "impact", "income"],
  },
  "BS Foreign Service": {
    riasecCode: ["S", "I", "E"],
    careerClusters: ["law", "business", "education"],
    keyStrengths: ["communication", "leadership", "analytical"],
    workValues: ["impact", "stability", "income"],
  },
  "BS International Studies": {
    riasecCode: ["I", "S", "E"],
    careerClusters: ["law", "business", "education"],
    keyStrengths: ["analytical", "communication", "leadership"],
    workValues: ["impact", "income", "autonomy"],
  },
  "Bachelor of Public Administration": {
    riasecCode: ["E", "S", "C"],
    careerClusters: ["law", "business", "education"],
    keyStrengths: ["leadership", "communication", "analytical"],
    workValues: ["impact", "stability", "autonomy"],
  },
  "BS Public Safety": {
    riasecCode: ["R", "S", "I"],
    careerClusters: ["law", "health"],
    keyStrengths: ["leadership", "interpersonal", "analytical"],
    workValues: ["stability", "impact", "balance"],
  },
  "BS Social Work": {
    riasecCode: ["S", "I", "E"],
    careerClusters: ["education", "health"],
    keyStrengths: ["interpersonal", "communication", "leadership"],
    workValues: ["impact", "stability", "balance"],
  },
  "Bachelor of Fine Arts Major in Industrial Design": {
    riasecCode: ["A", "R", "I"],
    careerClusters: ["arts", "engineering"],
    keyStrengths: ["creative", "analytical", "technical"],
    workValues: ["autonomy", "income", "impact"],
  },
  "Bachelor of Fine Arts Major in Painting": {
    riasecCode: ["A", "I", "S"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["creative", "communication", "analytical"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "Bachelor of Fine Arts Major in Sculpture": {
    riasecCode: ["A", "R", "I"],
    careerClusters: ["arts", "education"],
    keyStrengths: ["creative", "technical", "communication"],
    workValues: ["autonomy", "impact", "balance"],
  },
  "Bachelor of Fine Arts Major in Visual Communication": {
    riasecCode: ["A", "E", "I"],
    careerClusters: ["arts", "business"],
    keyStrengths: ["creative", "communication", "technical"],
    workValues: ["autonomy", "income", "balance"],
  },
  "Bachelor of Library and Information Science": {
    riasecCode: ["C", "I", "S"],
    careerClusters: ["education", "science"],
    keyStrengths: ["analytical", "communication", "technical"],
    workValues: ["stability", "autonomy", "balance"],
  },
  "BS Marine Transportation": {
    riasecCode: ["R", "I", "C"],
    careerClusters: ["engineering", "tech"],
    keyStrengths: ["technical", "analytical", "leadership"],
    workValues: ["income", "stability", "autonomy"],
  },
  "Bachelor of Physical Education": {
    riasecCode: ["S", "R", "E"],
    careerClusters: ["education", "health"],
    keyStrengths: ["interpersonal", "leadership", "communication"],
    workValues: ["balance", "stability", "impact"],
  },
  "Bachelor in Elementary Education": {
    riasecCode: ["S", "A", "C"],
    careerClusters: ["education"],
    keyStrengths: ["communication", "interpersonal", "creative"],
    workValues: ["stability", "impact", "balance"],
  },
  "Bachelor in Secondary Education": {
    riasecCode: ["S", "A", "I"],
    careerClusters: ["education"],
    keyStrengths: ["communication", "interpersonal", "analytical"],
    workValues: ["stability", "impact", "balance"],
  },
};

// ---------------------------------------------------------------------------
// Scoring logic
// ---------------------------------------------------------------------------

/** Weights for the 4 sub-scores within the overall profile fit. */
const SCORE_WEIGHTS = {
  riasec: 0.35,
  careerGoals: 0.25,
  strengths: 0.25,
  workValues: 0.15,
};

/**
 * Compute the Interest & Aptitude Fit of a student profile against a program.
 * Returns sub-scores (each 0-100) and a weighted overall score (0-100).
 *
 * If the profile is null/undefined (student hasn't completed it yet), returns
 * null — the caller should fall back to the academic-only blend.
 */
export function computeProfileMatch(
  profile: InterestProfile | null | undefined,
  program: string
): ProfileMatchResult | null {
  if (!profile) return null;

  const pp = PROGRAM_PROFILES[program];
  if (!pp) return null;

  // --- RIASEC score (35%) ---
  // Weighted average of the student's scores on the program's top-3 dimensions.
  // First dimension carries 50% weight, second 30%, third 20%.
  const riasecWeights = [0.5, 0.3, 0.2];
  let riasecScore = 0;
  for (let i = 0; i < pp.riasecCode.length && i < 3; i++) {
    const dim = pp.riasecCode[i];
    const studentVal = profile.riasec[dim] ?? 0;
    riasecScore += studentVal * riasecWeights[i];
  }
  riasecScore = Math.round(Math.max(0, Math.min(100, riasecScore)));

  // --- Career goals score (25%) ---
  // What fraction of the program's career clusters appear in the student's
  // aspirations? Baseline of 30 so unexplored areas aren't zeroed out.
  const studentClusters = new Set(profile.careerGoals || []);
  const programClusters = pp.careerClusters;
  const matchedClusters = programClusters.filter((c) => studentClusters.has(c));
  const clusterRatio =
    programClusters.length > 0
      ? matchedClusters.length / programClusters.length
      : 0;
  const careerGoalsScore = Math.round(30 + clusterRatio * 70);

  // --- Strengths score (25%) ---
  // Average of the student's self-ratings (1-10) on the program's 3 key
  // strengths, scaled to 0-100.
  const strengthVals = pp.keyStrengths.map((s) => {
    const v = profile.strengths?.[s];
    return typeof v === "number" ? Math.max(0, Math.min(10, v)) : 5;
  });
  const avgStrength =
    strengthVals.length > 0
      ? strengthVals.reduce((a, b) => a + b, 0) / strengthVals.length
      : 5;
  const strengthsScore = Math.round((avgStrength / 10) * 100);

  // --- Work values score (15%) ---
  // Same approach as career goals: fraction of program values in student's
  // selections, with a 30 baseline.
  const studentValues = new Set(profile.workValues || []);
  const programValues = pp.workValues;
  const matchedValues = programValues.filter((v) => studentValues.has(v));
  const valueRatio =
    programValues.length > 0
      ? matchedValues.length / programValues.length
      : 0;
  const workValuesScore = Math.round(30 + valueRatio * 70);

  // --- Overall ---
  const overallScore = Math.round(
    riasecScore * SCORE_WEIGHTS.riasec +
      careerGoalsScore * SCORE_WEIGHTS.careerGoals +
      strengthsScore * SCORE_WEIGHTS.strengths +
      workValuesScore * SCORE_WEIGHTS.workValues
  );

  // --- Student's top-3 RIASEC (for display) ---
  const studentRiasecTop3 = (Object.entries(profile.riasec) as [
    RiasecDimension,
    number
  ][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([dim]) => dim);

  // --- Summary sentence ---
  const summary = buildSummary(
    riasecScore,
    careerGoalsScore,
    strengthsScore,
    workValuesScore,
    overallScore,
    studentRiasecTop3,
    pp.riasecCode,
    program,
    matchedClusters
  );

  return {
    overallScore,
    riasecScore,
    careerGoalsScore,
    strengthsScore,
    workValuesScore,
    studentRiasecTop3,
    programRiasecCode: pp.riasecCode,
    summary,
    components: [
      {
        label: "RIASEC Interest Alignment",
        value: `${riasecScore} / 100 (weight 35%)`,
        raw: riasecScore,
      },
      {
        label: "Career Goals Alignment",
        value: `${careerGoalsScore} / 100 (weight 25%)`,
        raw: careerGoalsScore,
      },
      {
        label: "Strengths Alignment",
        value: `${strengthsScore} / 100 (weight 25%)`,
        raw: strengthsScore,
      },
      {
        label: "Work Values Alignment",
        value: `${workValuesScore} / 100 (weight 15%)`,
        raw: workValuesScore,
      },
    ],
  };
}

function buildSummary(
  riasec: number,
  career: number,
  strengths: number,
  values: number,
  overall: number,
  studentTop3: RiasecDimension[],
  programCode: RiasecDimension[],
  program: string,
  matchedClusters: CareerClusterId[]
): string {
  const parts: string[] = [];
  const studentCode = studentTop3.join("");
  const progCode = programCode.join("");

  parts.push(
    `Your Holland code is ${studentCode}; ${program}'s ideal profile is ${progCode}.`
  );

  if (riasec >= 75) {
    parts.push("Your interests strongly match this program's domain.");
  } else if (riasec >= 55) {
    parts.push("Your interests partially align with this program.");
  } else {
    parts.push("Your interests differ from this program's typical domain.");
  }

  if (matchedClusters.length > 0) {
    parts.push(
      `Your career aspirations include ${matchedClusters
        .map((c) => CAREER_CLUSTERS[c].name)
        .join(", ")}, which this program leads into.`
    );
  } else {
    parts.push("This program's career path is outside your stated aspirations.");
  }

  if (strengths >= 75) {
    parts.push("Your self-assessed strengths are well-suited to this program.");
  } else if (strengths >= 55) {
    parts.push("Your strengths are a moderate fit for this program.");
  } else {
    parts.push("Developing the key strengths for this program would help you succeed.");
  }

  parts.push(
    `Overall Interest & Aptitude Fit: ${overall}/100 (RIASEC ${riasec}, Goals ${career}, Strengths ${strengths}, Values ${values}).`
  );

  return parts.join(" ");
}

// ---------------------------------------------------------------------------
// Serialization helpers
// ---------------------------------------------------------------------------

/** Serialize a profile to a JSON string for DB storage. */
export function serializeProfile(profile: InterestProfile): string {
  return JSON.stringify(profile);
}

/** Parse a profile from a JSON string. Returns null on failure. */
export function parseProfile(raw: string | null | undefined): InterestProfile | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    if (
      obj &&
      typeof obj === "object" &&
      obj.riasec &&
      obj.strengths &&
      Array.isArray(obj.careerGoals) &&
      Array.isArray(obj.workValues)
    ) {
      return obj as InterestProfile;
    }
    return null;
  } catch {
    return null;
  }
}

/** Create a default/empty profile (all RIASEC at 50, strengths at 5, no goals/values). */
export function createEmptyProfile(): InterestProfile {
  return {
    riasec: { R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 },
    careerGoals: [],
    strengths: {
      analytical: 5,
      creative: 5,
      interpersonal: 5,
      technical: 5,
      leadership: 5,
      communication: 5,
    },
    workValues: [],
    completedAt: new Date().toISOString(),
  };
}
