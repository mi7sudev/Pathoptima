"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Landmark, FileCheck, Compass, ShieldCheck, ScrollText, Cpu, GitBranch,
  Scale, BookOpen, Award, AlertTriangle, CheckCircle2, Info, Calculator,
  Layers, ChevronRight, Sparkles, ArrowRight, Library, FlaskConical,
  GraduationCap, Repeat,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch, useAuthStore } from "@/lib/stores/auth-store";
import { useRouterStore } from "@/lib/stores/router-store";
import { CHED_PROGRAM_INFO } from "@/lib/ml/ched-data";

// ---------------------------------------------------------------------------
// Types (mirror of ChedAlgorithmResult from ched-algorithm.ts)
// ---------------------------------------------------------------------------
type StageResult = {
  stage: number;
  name: string;
  reference: string;
  referenceLabel: string;
  score: number;
  weight: number;
  contribution: number;
  rationale: string;
  isGate: boolean;
  passed: boolean;
  components?: { label: string; value: string; raw: number }[];
};

type AlgorithmResult = {
  overallScore: number;
  stages: StageResult[];
  eligibility: "Eligible" | "Conditional" | "Not Eligible";
  methodology: string;
  references: { cmo: string; title: string; usage: string }[];
  version: string;
};

// ---------------------------------------------------------------------------
// Static methodology documentation (independent of any student)
// ---------------------------------------------------------------------------
const METHODOLOGY_STAGES = [
  {
    n: 1,
    name: "Track-Strand Eligibility",
    weight: 30,
    reference: "DepEd DO No. 36, s. 2016",
    referenceLabel: "SHS Track-Strand to Program mapping",
    icon: Compass,
    isGate: true,
    description:
      "Hard eligibility gate. Checks whether the student's SHS track/strand is in CHED's aligned-track list for the program. Programs outside the aligned list are penalized and flagged as conditional.",
    formula: "score = 100 (Aligned) · 65 (Adjacent) · 30 (Not Aligned)",
  },
  {
    n: 2,
    name: "OBE Program Outcomes Readiness",
    weight: 25,
    reference: "CMO No. 46, s. 2012",
    referenceLabel: "Outcomes-Based Education (OBE) framework",
    icon: GraduationCap,
    isGate: false,
    description:
      "Measures the student's demonstrated proficiency in each CHED-listed related subject for the program. Each subject grade maps to an OBE readiness band, then the per-subject scores are averaged.",
    formula: "score = avg(per-subject: ≥90→100, ≥85→90, ≥80→75, ≥75→55, else→30)",
  },
  {
    n: 3,
    name: "PQF Level 6 Academic Rigor",
    weight: 15,
    reference: "CMO No. 23, s. 2016",
    referenceLabel: "Philippine Qualifications Framework (PQF)",
    icon: Scale,
    isGate: false,
    description:
      "All baccalaureates are PQF Level 6. Highly rigorous programs (5-year, board-gated) demand a higher GWA per CHED admission guidance. We compare the student's GWA against the program's rigor-tier benchmark.",
    formula: "score = scaled GWA against tier threshold (high≥85, rigorous≥82, standard≥80)",
  },
  {
    n: 4,
    name: "Subject-Specific Compliance",
    weight: 20,
    reference: "Program-specific CMO",
    referenceLabel: "Policies, Standards and Guidelines (PSG)",
    icon: FileCheck,
    isGate: false,
    description:
      "Each program's CMO lists the SHS subjects considered related/required. We verify the student has taken each one and meets a program-tier benchmark (high≥83, rigorous≥80, standard≥78).",
    formula: "score = 100 × (subjects met / total related subjects)",
  },
  {
    n: 5,
    name: "Curriculum Coherence (Prior Learning)",
    weight: 10,
    reference: "CMO No. 38, s. 2021",
    referenceLabel: "ETEEAP — prior-learning recognition",
    icon: Library,
    isGate: false,
    description:
      "Applies ETEEAP's philosophy of crediting demonstrated prior learning. If the student's specialized or custom subjects show continuity with the program's first-year curriculum, bonus readiness is awarded.",
    formula: "score = hint-match base + specialized-subjects bonus + grade boost",
  },
] as const;

const STAGE_COLORS = [
  "text-primary",       // Stage 1
  "text-emerald-600",   // Stage 2
  "text-amber-600",     // Stage 3
  "text-rose-600",      // Stage 4
  "text-violet-600",    // Stage 5
];

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function StudentChedAlgorithm() {
  const user = useAuthStore((s) => s.user);
  const navigate = useRouterStore((s) => s.navigate);
  const [me, setMe] = useState<any>(null);
  const [recs, setRecs] = useState<any[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // The program currently being analyzed
  const defaultProgram = useMemo(() => recs[0]?.recommendedProgram || "", [recs]);
  const [selectedProgram, setSelectedProgram] = useState<string>("");
  const [algorithm, setAlgorithm] = useState<AlgorithmResult | null>(null);
  const [loadingAlgo, setLoadingAlgo] = useState(false);
  const [algoError, setAlgoError] = useState<string | null>(null);

  // Load profile + history once
  useEffect(() => {
    (async () => {
      try {
        const [meRes, recRes] = await Promise.all([
          apiFetch("/api/auth/me"),
          apiFetch("/api/recommendations/history"),
        ]);
        setMe(meRes);
        setRecs((recRes.recommendations || []).slice(0, 5));
      } catch {
        // ignore
      } finally {
        setLoadingProfile(false);
      }
    })();
  }, []);

  // Default-select the student's latest recommended program
  useEffect(() => {
    if (!selectedProgram && defaultProgram) {
      setSelectedProgram(defaultProgram);
    }
  }, [defaultProgram, selectedProgram]);

  // Run the algorithm whenever the selected program changes
  useEffect(() => {
    if (!selectedProgram) return;
    let cancelled = false;
    (async () => {
      setLoadingAlgo(true);
      setAlgoError(null);
      try {
        const res = await apiFetch(
          `/api/recommendations/ched-algorithm?program=${encodeURIComponent(selectedProgram)}`
        );
        if (!cancelled) setAlgorithm(res.algorithm);
      } catch (e: any) {
        if (!cancelled) {
          setAlgorithm(null);
          setAlgoError(e?.message || "Could not compute the algorithm breakdown.");
        }
      } finally {
        if (!cancelled) setLoadingAlgo(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedProgram]);

  const profile = me?.profile;
  const academic = me?.academic;
  const studentTrack = profile?.track || "";
  const hasAcademic =
    academic &&
    academic.english != null &&
    academic.math != null &&
    academic.science != null &&
    academic.filipino != null &&
    academic.ict != null &&
    academic.specializedSubjects != null;

  const allPrograms = useMemo(() => Object.keys(CHED_PROGRAM_INFO), []);

  if (loadingProfile) {
    return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Hero — Our CHED-Aligned Recommendation Methodology */}
      <Card className="glass-strong border-border hero-shadow overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="icon-tile h-12 w-12 shrink-0">
              <Cpu className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="eyebrow-strong mb-1.5 inline-block">Recommendation Methodology</span>
              <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight mb-2">
                Our CHED-Aligned Recommendation Methodology
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                PathOptima&rsquo;s recommendation engine is built directly on the Commission on Higher
                Education&rsquo;s official policy framework. Our methodology operationalizes CHED&rsquo;s
                Memorandum Orders (CMOs), the Philippine Qualifications Framework (PQF), the
                Outcomes-Based Education (OBE) framework, and the official SHS track-strand to program
                mapping into a structured, auditable, 5-stage scoring algorithm. Every stage is
                traceable to a specific CHED issuance, so each recommendation is fully grounded in
                national policy &mdash; not guesswork.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  "CMO No. 46, s. 2012 (OBE)",
                  "CMO No. 23, s. 2016 (PQF)",
                  "CMO No. 20, s. 2013 (GEC)",
                  "DepEd DO No. 36, s. 2016 (SHS)",
                  "CMO No. 38, s. 2021 (ETEEAP)",
                ].map((ref) => (
                  <Badge
                    key={ref}
                    variant="outline"
                    className="status-neutral text-[0.6875rem] font-normal"
                  >
                    <FileCheck className="w-3 h-3 mr-1" /> {ref}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Methodology overview — the 5 stages as static reference */}
      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" /> The 5-Stage CHED-Aligned Methodology
            <Badge variant="outline" className="status-neutral text-xs ml-auto font-normal">
              v1.0
            </Badge>
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Each stage is a pure function with an explicit CHED reference. Weights sum to 100%.
            The overall CHED score blends with the ML model's statistical confidence to produce the
            final recommendation ranking.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {METHODOLOGY_STAGES.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.n}
                  className="p-4 rounded-lg border border-border bg-secondary/40 hover:bg-secondary/70 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 h-9 w-9 rounded-md bg-background border border-border flex items-center justify-center">
                      <Icon className={`h-4 w-4 ${STAGE_COLORS[s.n - 1]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[0.6875rem] font-semibold tracking-wider text-muted-foreground">
                          STAGE {s.n}
                        </span>
                        <h4 className="font-medium text-sm text-foreground">{s.name}</h4>
                        {s.isGate && (
                          <Badge className="status-warning text-[0.625rem] py-0 px-1.5">
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Gate
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="status-neutral text-[0.625rem] py-0 px-1.5 ml-auto font-normal"
                        >
                          Weight: {s.weight}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                        {s.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem]">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <ScrollText className="w-3 h-3" />
                          <span className="font-medium text-foreground/80">{s.reference}</span>
                          <span className="text-muted-foreground/70">— {s.referenceLabel}</span>
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-[0.6875rem] text-muted-foreground bg-background/70 border border-border/60 rounded px-2 py-1">
                        {s.formula}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Final blend note */}
          <div className="mt-4 p-4 rounded-lg border border-border bg-background/70">
            <div className="eyebrow flex items-center gap-1.5 mb-2">
              <GitBranch className="w-3 h-3" /> Final Blending (Three Signals)
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              The final confidence blends three independent signals, so no single source can
              dominate a recommendation:
            </p>
            <div className="grid sm:grid-cols-3 gap-2 mb-3">
              <div className="rounded-md border border-border bg-secondary/40 px-3 py-2">
                <div className="text-[0.6875rem] font-semibold text-foreground">ML Model</div>
                <div className="font-mono text-xs text-muted-foreground">weight 0.20</div>
                <div className="text-[0.625rem] text-muted-foreground/80 mt-0.5">Statistical pattern-match on grades &amp; track</div>
              </div>
              <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2">
                <div className="text-[0.6875rem] font-semibold text-foreground">CHED Algorithm</div>
                <div className="font-mono text-xs text-muted-foreground">weight 0.45</div>
                <div className="text-[0.625rem] text-muted-foreground/80 mt-0.5">Policy-grounded academic readiness (this page)</div>
              </div>
              <div className="rounded-md border border-border bg-secondary/40 px-3 py-2">
                <div className="text-[0.6875rem] font-semibold text-foreground">Interest &amp; Aptitude</div>
                <div className="font-mono text-xs text-muted-foreground">weight 0.35</div>
                <div className="text-[0.625rem] text-muted-foreground/80 mt-0.5">RIASEC + goals + strengths + values</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-mono text-foreground/90">final = ML × 0.20 + CHED × 0.45 + Profile × 0.35</span>.
              When the student has not yet completed the interest profile, the system falls back to
              <span className="font-mono text-foreground/90"> ML × 0.60 + CHED × 0.40</span>. When Stage 1
              (eligibility gate) fails, the final confidence is further penalized by 30% — recommendations
              cannot override CHED&rsquo;s track-strand eligibility rules.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Live computation */}
      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="w-4 h-4 text-primary" /> Live Algorithm Breakdown
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Select a college program to run the 5-stage algorithm against your saved academic record.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Program selector + student context */}
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="flex-1 space-y-1.5">
              <label className="eyebrow flex items-center gap-1.5">
                <Award className="w-3 h-3" /> Program to analyze
              </label>
              <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a CHED-recognized program" />
                </SelectTrigger>
                <SelectContent>
                  {allPrograms.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-2 text-[0.6875rem]">
              <div className="px-3 py-2 rounded-md border border-border bg-secondary/50">
                <span className="text-muted-foreground">Track: </span>
                <span className="font-medium text-foreground">{studentTrack || "—"}</span>
              </div>
              <div className="px-3 py-2 rounded-md border border-border bg-secondary/50">
                <span className="text-muted-foreground">GWA: </span>
                <span className="font-medium text-foreground">
                  {hasAcademic
                    ? (
                        [
                          academic.english,
                          academic.math,
                          academic.science,
                          academic.filipino,
                          academic.ict,
                          academic.specializedSubjects,
                        ].reduce((a: number, b: number) => a + b, 0) / 6
                      ).toFixed(2)
                    : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Missing academic record notice */}
          {!hasAcademic && (
            <div className="p-3 rounded-lg border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <p className="font-medium text-foreground mb-0.5">Academic record incomplete</p>
                <p className="text-muted-foreground">
                  Enter all your SHS subject grades to see a live algorithm breakdown.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate("student-academic")}
              >
                Enter grades <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}

          {/* Loading state */}
          {loadingAlgo && (
            <div className="h-48 animate-pulse bg-muted/30 rounded-lg" />
          )}

          {/* Error state */}
          {algoError && !loadingAlgo && (
            <div className="p-3 rounded-lg border border-rose-300/60 bg-rose-50 dark:bg-rose-950/30 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">{algoError}</p>
            </div>
          )}

          {/* Algorithm result */}
          {algorithm && !loadingAlgo && (
            <AlgorithmBreakdown algorithm={algorithm} program={selectedProgram} />
          )}
        </CardContent>
      </Card>

      {/* References — full CMO list */}
      {algorithm && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> CHED Issuances Referenced
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Every stage of this algorithm is traceable to a specific CHED or DepEd issuance.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {algorithm.references.map((r, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg border border-border bg-secondary/40 flex items-start gap-3"
                >
                  <ScrollText className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-xs text-foreground">{r.cmo}</div>
                    <div className="text-[0.6875rem] text-muted-foreground leading-snug mt-0.5">
                      {r.title}
                    </div>
                    <div className="text-[0.625rem] text-muted-foreground/80 mt-1 italic">
                      Used in: {r.usage}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cross-links */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          onClick={() => navigate("student-ched")}
          className="text-left p-4 rounded-lg border border-border bg-background hover:bg-secondary/60 transition-colors group"
        >
          <div className="flex items-center gap-2 mb-1">
            <Landmark className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">CHED Compliance Dashboard</span>
            <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-muted-foreground">
            See your personalized CHED alignment, track coverage, and the full program directory.
          </p>
        </button>
        <button
          onClick={() => navigate("student-recommendations")}
          className="text-left p-4 rounded-lg border border-border bg-background hover:bg-secondary/60 transition-colors group"
        >
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Generate a Recommendation</span>
            <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-muted-foreground">
            Run the full engine — ML prediction + CHED algorithm — against your grades.
          </p>
        </button>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Algorithm breakdown sub-component
// ---------------------------------------------------------------------------
function AlgorithmBreakdown({
  algorithm,
  program,
}: {
  algorithm: AlgorithmResult;
  program: string;
}) {
  const eligibilityColor =
    algorithm.eligibility === "Eligible"
      ? "status-success"
      : algorithm.eligibility === "Conditional"
      ? "status-warning"
      : "status-danger";

  return (
    <div className="space-y-4">
      {/* Overall score + eligibility */}
      <div className="grid sm:grid-cols-[1fr_1.4fr] gap-4">
        <div className="p-4 rounded-lg border border-border bg-secondary/50 flex flex-col">
          <div className="eyebrow flex items-center gap-1.5 mb-2">
            <ShieldCheck className="w-3 h-3" /> Overall CHED Score
          </div>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-4xl">{algorithm.overallScore}</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
          </div>
          <Progress value={algorithm.overallScore} className="h-1.5 mt-2.5" />
          <Badge className={`${eligibilityColor} text-xs mt-3 self-start`}>
            {algorithm.eligibility}
          </Badge>
        </div>
        <div className="p-4 rounded-lg border border-border bg-secondary/30">
          <div className="eyebrow flex items-center gap-1.5 mb-2">
            <Info className="w-3 h-3" /> Methodology
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {algorithm.methodology}
          </p>
          <div className="mt-2 text-[0.6875rem] text-muted-foreground/80 italic">
            Methodology version: <span className="font-medium text-foreground/70">{algorithm.version}</span>
            {" · "}Analyzed program: <span className="font-medium text-foreground/70">{program}</span>
          </div>
        </div>
      </div>

      {/* Per-stage breakdown */}
      <div className="space-y-3">
        <div className="eyebrow flex items-center gap-1.5">
          <FlaskConical className="w-3 h-3" /> Per-Stage Computation
        </div>
        {algorithm.stages.map((s) => {
          const meta = METHODOLOGY_STAGES[s.stage - 1];
          const Icon = meta?.icon || Info;
          const scoreColor =
            s.score >= 85
              ? "text-emerald-600"
              : s.score >= 65
              ? "text-amber-600"
              : "text-rose-600";
          return (
            <div
              key={s.stage}
              className="p-4 rounded-lg border border-border bg-background/70"
            >
              {/* Stage header */}
              <div className="flex items-start gap-3 mb-3">
                <div className="shrink-0 h-9 w-9 rounded-md bg-secondary border border-border flex items-center justify-center">
                  <Icon className={`h-4 w-4 ${STAGE_COLORS[s.stage - 1]}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[0.6875rem] font-semibold tracking-wider text-muted-foreground">
                      STAGE {s.stage}
                    </span>
                    <h4 className="font-medium text-sm text-foreground">{s.name}</h4>
                    {s.isGate && (
                      <Badge
                        className={
                          s.passed
                            ? "status-success text-[0.625rem] py-0 px-1.5"
                            : "status-danger text-[0.625rem] py-0 px-1.5"
                        }
                      >
                        {s.passed ? (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" /> Gate passed
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Gate failed
                          </>
                        )}
                      </Badge>
                    )}
                  </div>
                  <div className="text-[0.6875rem] text-muted-foreground mt-0.5 flex items-center gap-1">
                    <ScrollText className="w-3 h-3" />
                    <span className="font-medium text-foreground/80">{s.reference}</span>
                    <span className="text-muted-foreground/70">— {s.referenceLabel}</span>
                  </div>
                </div>
              </div>

              {/* Score + weight + contribution */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="p-2.5 rounded-md border border-border bg-secondary/40 text-center">
                  <div className="text-[0.625rem] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Score
                  </div>
                  <div className={`text-xl font-semibold ${scoreColor}`}>{s.score}</div>
                  <div className="text-[0.625rem] text-muted-foreground">/ 100</div>
                </div>
                <div className="p-2.5 rounded-md border border-border bg-secondary/40 text-center">
                  <div className="text-[0.625rem] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Weight
                  </div>
                  <div className="text-xl font-semibold text-foreground">
                    {Math.round(s.weight * 100)}%
                  </div>
                  <div className="text-[0.625rem] text-muted-foreground">of total</div>
                </div>
                <div className="p-2.5 rounded-md border border-border bg-secondary/40 text-center">
                  <div className="text-[0.625rem] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Contribution
                  </div>
                  <div className="text-xl font-semibold text-primary">
                    +{s.contribution.toFixed(1)}
                  </div>
                  <div className="text-[0.625rem] text-muted-foreground">points</div>
                </div>
              </div>

              {/* Progress bar showing score vs weight */}
              <div className="mb-3">
                <div className="flex justify-between text-[0.625rem] text-muted-foreground mb-1">
                  <span>Stage score</span>
                  <span>{s.score}/100</span>
                </div>
                <Progress value={s.score} className="h-1.5" />
              </div>

              {/* Rationale */}
              <div className="p-3 rounded-md bg-secondary/30 border border-border/60 mb-3">
                <p className="text-xs text-muted-foreground leading-relaxed">{s.rationale}</p>
              </div>

              {/* Components */}
              {s.components && s.components.length > 0 && (
                <div>
                  <div className="text-[0.625rem] uppercase tracking-wider text-muted-foreground mb-1.5">
                    Components
                  </div>
                  <div className="grid sm:grid-cols-2 gap-1.5">
                    {s.components.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-border/70 bg-background/60 text-[0.6875rem]"
                      >
                        <span className="text-muted-foreground truncate">{c.label}</span>
                        <span className="font-medium text-foreground/80 font-mono text-[0.625rem]">
                          {c.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Sum-of-contributions check */}
        <div className="p-3 rounded-lg border border-primary/30 bg-primary/5 flex items-center gap-3">
          <Repeat className="w-4 h-4 text-primary shrink-0" />
          <div className="flex-1 text-xs">
            <span className="text-muted-foreground">Sum of weighted contributions: </span>
            <span className="font-semibold text-foreground">
              {algorithm.stages.reduce((sum, s) => sum + s.contribution, 0).toFixed(1)}
            </span>
            <span className="text-muted-foreground"> → rounds to overall score </span>
            <span className="font-semibold text-primary">{algorithm.overallScore}/100</span>
          </div>
        </div>
      </div>
    </div>
  );
}
