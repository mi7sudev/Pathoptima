"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Landmark, FileCheck, Compass, ShieldCheck, ScrollText, Cpu, GitBranch,
  Scale, AlertTriangle, CheckCircle2, Info, ChevronRight, ArrowRight,
  Library, FlaskConical, GraduationCap, Repeat,
} from "lucide-react";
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
  // Manual re-run trigger for the "Run Algorithm" button (auto-run preserved via useEffect)
  const [refreshKey, setRefreshKey] = useState(0);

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

  // Run the algorithm whenever the selected program changes (or the user re-runs)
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
  }, [selectedProgram, refreshKey]);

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

  const computedGWA =
    hasAcademic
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
      : null;

  const allPrograms = useMemo(() => Object.keys(CHED_PROGRAM_INFO), []);

  if (loadingProfile) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-96 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Page header */}
      <section aria-label="CHED Algorithm page header">
        <span className="eyebrow">CHED</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          CHED Algorithm
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          PathOptima&rsquo;s recommendation engine is built directly on the Commission on Higher
          Education&rsquo;s official policy framework. The 5-stage methodology operationalizes CHED
          Memorandum Orders (CMOs), the Philippine Qualifications Framework (PQF), the Outcomes-Based
          Education (OBE) framework, and the official SHS track-strand to program mapping into a
          structured, auditable scoring algorithm &mdash; every stage traceable to a specific CHED
          issuance, so each recommendation is fully grounded in national policy, not guesswork.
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
        <div className="hairline mt-5" />
      </section>

      {/* Methodology timeline — numbered academic list, not equal cards */}
      <section aria-label="5-stage CHED-aligned methodology">
        <div className="flex items-baseline justify-between mb-3 flex-wrap gap-2">
          <div>
            <span className="eyebrow">Methodology</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">
              The 5-Stage CHED-Aligned Methodology
            </h3>
          </div>
          <Badge variant="outline" className="status-neutral text-xs">
            v1.0
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4 max-w-3xl leading-relaxed">
          Each stage is a pure function with an explicit CHED reference. Weights sum to 100%. The
          overall CHED score blends with the ML model&rsquo;s statistical confidence to produce the
          final recommendation ranking.
        </p>
        <ol className="bg-card border border-border rounded-lg overflow-hidden divide-y divide-border">
          {METHODOLOGY_STAGES.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.n} className="px-5 py-4 flex items-start gap-4 sm:gap-5">
                <div className="shrink-0 flex flex-col items-center gap-2 w-12">
                  <span className="process-numeral text-3xl">
                    {String(s.n).padStart(2, "0")}
                  </span>
                  <span className="icon-tile h-9 w-9">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h4 className="font-display font-semibold text-base text-foreground">
                      {s.name}
                    </h4>
                    {s.isGate && (
                      <Badge className="status-warning text-[0.625rem] py-0 px-1.5">
                        <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Gate
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className="status-neutral text-[0.625rem] font-normal ml-auto"
                    >
                      Weight: {s.weight}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">
                    {s.description}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground flex-wrap">
                    <ScrollText className="w-3 h-3 shrink-0" />
                    <span className="font-medium text-foreground/80">{s.reference}</span>
                    <span className="text-muted-foreground/70">— {s.referenceLabel}</span>
                  </div>
                  <div className="mt-2 font-mono text-[0.6875rem] text-foreground/80 bg-secondary/60 border border-border rounded px-2 py-1 break-words">
                    {s.formula}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Final blend note */}
        <div className="mt-4 bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <div className="eyebrow flex items-center gap-1.5">
              <GitBranch className="w-3 h-3" /> Final Blending (Three Signals)
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mt-2">
              The final confidence blends three independent signals, so no single source can dominate
              a recommendation:
            </p>
          </div>
          <dl className="divide-y divide-border">
            <BlendRow
              label="ML Model"
              weight="0.20"
              desc="Statistical pattern-match on grades & track"
            />
            <BlendRow
              label="CHED Algorithm"
              weight="0.45"
              desc="Policy-grounded academic readiness (this page)"
              highlight
            />
            <BlendRow
              label="Interest & Aptitude"
              weight="0.35"
              desc="RIASEC + goals + strengths + values"
            />
          </dl>
          <div className="px-5 py-4 border-t border-border bg-secondary/30">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-mono text-foreground/90">
                final = ML × 0.20 + CHED × 0.45 + Profile × 0.35
              </span>
              . When the student has not yet completed the interest profile, the system falls back to{" "}
              <span className="font-mono text-foreground/90">ML × 0.60 + CHED × 0.40</span>. When Stage
              1 (eligibility gate) fails, the final confidence is further penalized by 30% —
              recommendations cannot override CHED&rsquo;s track-strand eligibility rules.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive runner */}
      <section aria-label="Live algorithm runner">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Live Computation</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">
              Run the Algorithm
            </h3>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <div className="flex flex-col md:flex-row md:items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <label htmlFor="program-select" className="eyebrow flex items-center gap-1.5">
                  <ScrollText className="w-3 h-3" /> Program to analyze
                </label>
                <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                  <SelectTrigger id="program-select" className="w-full">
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
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
                onClick={() => setRefreshKey((k) => k + 1)}
                disabled={!selectedProgram || loadingAlgo}
              >
                <Cpu className="w-4 h-4 mr-2" /> Run Algorithm
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 text-[0.6875rem] mt-3">
              <div className="px-3 py-1.5 rounded-md border border-border bg-secondary/40">
                <span className="text-muted-foreground">Track: </span>
                <span className="font-medium text-foreground">{studentTrack || "—"}</span>
              </div>
              <div className="px-3 py-1.5 rounded-md border border-border bg-secondary/40">
                <span className="text-muted-foreground">GWA: </span>
                <span className="font-medium text-foreground">
                  {computedGWA ?? "—"}
                </span>
              </div>
            </div>
            {!hasAcademic && (
              <div className="mt-3 p-3 rounded-lg border border-warning/30 bg-warning/5 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div className="flex-1 text-xs">
                  <p className="font-medium text-foreground mb-0.5">Academic record incomplete</p>
                  <p className="text-muted-foreground">
                    Enter all your SHS subject grades to see a live algorithm breakdown.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-border bg-card hover:bg-secondary shrink-0"
                  onClick={() => navigate("student-academic")}
                >
                  Enter grades <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            )}
          </div>
          <div className="p-5">
            {loadingAlgo && (
              <div className="space-y-3">
                <div className="h-24 rounded-md bg-secondary/40 animate-pulse" />
                <div className="h-64 rounded-md bg-secondary/40 animate-pulse" />
              </div>
            )}
            {algoError && !loadingAlgo && (
              <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/5 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">{algoError}</p>
              </div>
            )}
            {algorithm && !loadingAlgo && (
              <AlgorithmBreakdown algorithm={algorithm} program={selectedProgram} />
            )}
          </div>
        </div>
      </section>

      {/* References — bibliography-style list */}
      {algorithm && (
        <section aria-label="CHED issuances referenced">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="eyebrow">References</span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">
                CHED Issuances Referenced
              </h3>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <p className="text-xs text-muted-foreground">
                Every stage of this algorithm is traceable to a specific CHED or DepEd issuance.
              </p>
            </div>
            <ol className="divide-y divide-border">
              {algorithm.references.map((r, i) => (
                <li key={i} className="px-5 py-3 flex items-start gap-3">
                  <span className="process-numeral text-sm shrink-0 w-6 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-semibold text-sm text-foreground">{r.cmo}</div>
                    <div className="text-xs text-muted-foreground leading-snug mt-0.5">{r.title}</div>
                    <div className="text-[0.625rem] text-muted-foreground/80 mt-1 italic">
                      Used in: {r.usage}
                    </div>
                  </div>
                  <ScrollText className="w-4 h-4 text-muted-foreground/60 shrink-0 mt-0.5 hidden sm:block" />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Cross-links */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          onClick={() => navigate("student-ched")}
          className="text-left p-4 rounded-lg border border-border bg-card hover:bg-secondary/60 transition-colors group"
        >
          <div className="flex items-center gap-2 mb-1">
            <Landmark className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium font-display text-foreground">
              CHED Compliance Dashboard
            </span>
            <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-xs text-muted-foreground">
            See your personalized CHED alignment, track coverage, and the full program directory.
          </p>
        </button>
        <button
          onClick={() => navigate("student-recommendations")}
          className="text-left p-4 rounded-lg border border-border bg-card hover:bg-secondary/60 transition-colors group"
        >
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium font-display text-foreground">
              Generate a Recommendation
            </span>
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
// BlendRow — definition-list entry for the final-blend three-signals table
// ---------------------------------------------------------------------------
function BlendRow({
  label,
  weight,
  desc,
  highlight,
}: {
  label: string;
  weight: string;
  desc: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`px-5 py-3 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-1 sm:gap-4 items-center ${
        highlight ? "bg-primary/5" : ""
      }`}
    >
      <div>
        <dt className="text-sm font-medium text-foreground">{label}</dt>
        <dd className="text-xs text-muted-foreground mt-0.5">{desc}</dd>
      </div>
      <dd className="font-mono text-sm text-foreground/80">weight {weight}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Algorithm breakdown sub-component — vertical divided list of per-stage scorecards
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

  const totalContribution = algorithm.stages
    .reduce((sum, s) => sum + s.contribution, 0)
    .toFixed(1);

  return (
    <div className="space-y-4">
      {/* Overall summary — definition-list / key-value grid */}
      <dl className="bg-card border border-border rounded-lg overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
        <div className="px-5 py-4">
          <dt className="eyebrow flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3" /> Overall CHED Score
          </dt>
          <dd className="mt-2">
            <div className="flex items-baseline gap-1">
              <span className="stat-value text-3xl">{algorithm.overallScore}</span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
            <Progress value={algorithm.overallScore} className="h-1 mt-2" />
          </dd>
        </div>
        <div className="px-5 py-4">
          <dt className="eyebrow">Eligibility</dt>
          <dd className="mt-2">
            <Badge className={`${eligibilityColor} text-xs`}>{algorithm.eligibility}</Badge>
          </dd>
          <dd className="text-[0.6875rem] text-muted-foreground mt-2">
            {algorithm.eligibility === "Eligible"
              ? "Meets all CHED gates"
              : algorithm.eligibility === "Conditional"
              ? "Gate failed — penalized"
              : "Outside aligned tracks"}
          </dd>
        </div>
        <div className="px-5 py-4">
          <dt className="eyebrow">Methodology</dt>
          <dd className="mt-2 text-xs text-foreground font-medium">v{algorithm.version}</dd>
          <dd className="text-[0.6875rem] text-muted-foreground mt-1">Analyzed program</dd>
          <dd className="text-xs text-foreground font-medium truncate">{program}</dd>
        </div>
        <div className="px-5 py-4">
          <dt className="eyebrow">Sum of Contributions</dt>
          <dd className="mt-2">
            <div className="flex items-baseline gap-1">
              <span className="stat-value text-3xl">{totalContribution}</span>
              <span className="text-xs text-muted-foreground">pts</span>
            </div>
          </dd>
          <dd className="text-[0.6875rem] text-muted-foreground mt-2">
            rounds to overall score
          </dd>
        </div>
      </dl>

      {/* Methodology description */}
      <div className="bg-secondary/30 border border-border rounded-lg px-5 py-3 flex items-start gap-2">
        <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">{algorithm.methodology}</p>
      </div>

      {/* Per-stage computation — vertical divided list (not card grid) */}
      <div>
        <div className="eyebrow flex items-center gap-1.5 mb-2">
          <FlaskConical className="w-3 h-3" /> Per-Stage Computation
        </div>
        <ol className="bg-card border border-border rounded-lg overflow-hidden divide-y divide-border">
          {algorithm.stages.map((s) => {
            const meta = METHODOLOGY_STAGES[s.stage - 1];
            const Icon = meta?.icon || Info;
            return (
              <li key={s.stage} className="px-5 py-4">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 flex flex-col items-center gap-2 w-12">
                    <span className="process-numeral text-2xl">
                      {String(s.stage).padStart(2, "0")}
                    </span>
                    <span className="icon-tile h-8 w-8">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Header row */}
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <h4 className="font-display font-semibold text-sm text-foreground">
                        {s.name}
                      </h4>
                      <Badge
                        variant="outline"
                        className="status-neutral text-[0.625rem] font-normal"
                      >
                        Weight {Math.round(s.weight * 100)}%
                      </Badge>
                      {s.isGate && (
                        <Badge
                          className={
                            s.passed
                              ? "status-success text-[0.625rem]"
                              : "status-danger text-[0.625rem]"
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
                    <div className="text-[0.6875rem] text-muted-foreground mt-1 flex items-center gap-1 flex-wrap">
                      <ScrollText className="w-3 h-3 shrink-0" />
                      <span className="font-medium text-foreground/80">{s.reference}</span>
                      <span className="text-muted-foreground/70">— {s.referenceLabel}</span>
                    </div>

                    {/* Score / Weight / Contribution — serif numerals */}
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      <div>
                        <div className="eyebrow text-[0.625rem]">Score</div>
                        <div className="font-display font-semibold text-xl text-foreground mt-0.5">
                          {s.score}
                          <span className="text-xs text-muted-foreground"> /100</span>
                        </div>
                      </div>
                      <div>
                        <div className="eyebrow text-[0.625rem]">Weight</div>
                        <div className="font-display font-semibold text-xl text-foreground mt-0.5">
                          {Math.round(s.weight * 100)}
                          <span className="text-xs text-muted-foreground">%</span>
                        </div>
                      </div>
                      <div>
                        <div className="eyebrow text-[0.625rem]">Contribution</div>
                        <div className="font-display font-semibold text-xl text-primary mt-0.5">
                          +{s.contribution.toFixed(1)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2">
                      <Progress value={s.score} className="h-1" />
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                      {s.rationale}
                    </p>

                    {s.components && s.components.length > 0 && (
                      <div className="mt-3">
                        <div className="eyebrow mb-1.5">Components</div>
                        <div className="grid sm:grid-cols-2 gap-1.5">
                          {s.components.map((c, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-border bg-secondary/40 text-[0.6875rem]"
                            >
                              <span className="text-muted-foreground truncate">{c.label}</span>
                              <span className="font-medium text-foreground font-mono text-[0.625rem]">
                                {c.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Sum-of-contributions check */}
        <div className="mt-3 p-3 rounded-lg border border-primary/30 bg-primary/5 flex items-center gap-3">
          <Repeat className="w-4 h-4 text-primary shrink-0" />
          <div className="flex-1 text-xs">
            <span className="text-muted-foreground">Sum of weighted contributions: </span>
            <span className="font-display font-semibold text-foreground">
              {totalContribution}
            </span>
            <span className="text-muted-foreground"> → rounds to overall score </span>
            <span className="font-display font-semibold text-primary">
              {algorithm.overallScore}/100
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
