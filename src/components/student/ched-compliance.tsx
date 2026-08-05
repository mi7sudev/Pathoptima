"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Landmark, FileCheck, ShieldCheck, Compass, ScrollText, Award, Scale,
  CheckCircle2, XCircle, Info, Search, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { apiFetch, useAuthStore } from "@/lib/stores/auth-store";
import { useRouterStore } from "@/lib/stores/router-store";
import {
  CHED_PROGRAM_INFO,
  CHED_GENERAL_GUIDELINES,
  getChedInfo,
  computeChedTrackAlignment,
} from "@/lib/ml/ched-data";

type RecWithChed = {
  recommendedProgram: string;
  confidence: number;
  matchingTrack: string;
  ched?: {
    cmo: string;
    cmoTitle: string;
    pqfLevel: number;
    duration: string;
    alignedTracks: string[];
    relatedSubjects: string[];
    professionalLicense?: string;
    coeField?: string;
    trackAlignment: { score: number; status: string };
    subjectCompliance: { subject: string; grade: number; met: boolean }[];
    overallCompliance: number;
    complianceStatus: string;
    summary: string;
    programGuidelines: string[];
    generalGuidelines: string[];
  };
};

// ---------------------------------------------------------------------------
// Methodology & CHED citations — bibliography rows (institutional icons only)
// ---------------------------------------------------------------------------
const METHODOLOGY_ROWS: {
  icon: typeof Compass;
  title: string;
  weight: string;
  body: string;
  cite: string;
}[] = [
  {
    icon: Compass,
    title: "Track Alignment Score",
    weight: "30% of final confidence",
    body:
      "Determines whether the student's SHS track/strand is recognized by CHED as aligned with the program. Direct match = 100%, strand-level/partial match = 65%, no alignment = 30%.",
    cite:
      "DepEd Order No. 36, s. 2016 (SHS tracks & strands) + CHED per-program admission guidelines in each program's CMO.",
  },
  {
    icon: FileCheck,
    title: "Subject Compliance Check",
    weight: "Adjusts final confidence ±5%",
    body:
      "For each CHED-related subject, the student's grade is checked against a benchmark of ≥ 80 (typical CHED-aligned admission expectation). Each met subject boosts the score; each unmet subject lowers it.",
    cite:
      "Program-specific CMOs (e.g. CMO No. 25, s. 2015 for BSCS) define related subjects; benchmark derived from typical HEI admission standards under CHED PSGs.",
  },
  {
    icon: Scale,
    title: "PQF Level Confirmation",
    weight: "Pass/fail floor",
    body:
      "Confirms the recommended program is a CHED-recognized baccalaureate at Philippine Qualifications Framework Level 6. Programs not at Level 6 are flagged, not scored.",
    cite:
      "CMO No. 23, s. 2016 — Policies and Standards for the Philippine Qualifications Framework (PQF).",
  },
  {
    icon: ScrollText,
    title: "ML Decision Tree (Personalization Layer)",
    weight: "70% of final confidence",
    body:
      "A decision-tree model trained on SHS academic records maps a student's subject strengths to programs. This layer is PathOptima's own — CHED does not prescribe a matching model. It is blended with the CHED track-alignment score to produce the final confidence.",
    cite:
      "Not CHED-derived. Trained on PathOptima's dataset; weights and splits are auditable in the Prediction Model page.",
  },
  {
    icon: ShieldCheck,
    title: "Final Confidence Blend",
    weight: "Output",
    body:
      "Final confidence = (ML confidence × 0.70) + (CHED track alignment × 0.30), then nudged ±5% by subject compliance. This weighting is a PathOptima design decision favoring personalization while keeping CHED alignment meaningful.",
    cite:
      "PathOptima design — documented in src/lib/ml/service.ts. Weighting can be tuned by administrators.",
  },
];

function statusClass(status: string): string {
  if (status === "Fully Compliant" || status === "Aligned") return "status-success";
  if (status === "Partially Compliant" || status === "Adjacent") return "status-warning";
  return "status-danger";
}

export function StudentChedCompliance() {
  const user = useAuthStore((s) => s.user);
  const navigate = useRouterStore((s) => s.navigate);
  const [me, setMe] = useState<any>(null);
  const [recs, setRecs] = useState<RecWithChed[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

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
        setLoading(false);
      }
    })();
  }, []);

  const profile = me?.profile;
  const academic = me?.academic;
  const studentTrack = profile?.track || "";

  // Personalized compliance summary — from the student's most recent recommendation
  const latestWithChed = recs.find((r) => r.ched);

  // Program directory — searchable list of all CHED-recognized programs
  const allPrograms = useMemo(() => Object.keys(CHED_PROGRAM_INFO), []);
  const filteredPrograms = useMemo(() => {
    if (!query.trim()) return allPrograms;
    const q = query.toLowerCase();
    return allPrograms.filter((p) => {
      const info = getChedInfo(p);
      return (
        p.toLowerCase().includes(q) ||
        info.cmo.toLowerCase().includes(q) ||
        info.alignedTracks.join(" ").toLowerCase().includes(q) ||
        (info.professionalLicense || "").toLowerCase().includes(q)
      );
    });
  }, [query, allPrograms]);

  // Track coverage stat — how many programs the student's track aligns with
  const trackCoverage = useMemo(() => {
    if (!studentTrack) return null;
    let aligned = 0;
    let adjacent = 0;
    allPrograms.forEach((p) => {
      const r = computeChedTrackAlignment(studentTrack, p);
      if (r.status === "Aligned") aligned++;
      else if (r.status === "Adjacent") adjacent++;
    });
    return {
      aligned,
      adjacent,
      total: allPrograms.length,
      pct: Math.round((aligned / allPrograms.length) * 100),
    };
  }, [studentTrack, allPrograms]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-80 rounded-lg bg-card border border-border animate-pulse" />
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
      <section aria-label="CHED Compliance page header">
        <span className="eyebrow">CHED</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          CHED Compliance
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          PathOptima aligns every recommendation with Philippine Commission on Higher Education
          Memorandum Orders (CMOs) and the Philippine Qualifications Framework (PQF). Review how your
          SHS track and grades map to CHED-recognized programs, governing policies, and admission
          requirements.
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            "CMO No. 23, s. 2016 (PQF)",
            "CMO No. 46, s. 2012 (OBE)",
            "CMO No. 20, s. 2013 (GEC)",
            "DepEd DO No. 36, s. 2016 (SHS)",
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

      {/* Personalized compliance summary — definition list / key-value table */}
      {latestWithChed?.ched ? (
        <section aria-label="Personalized CHED compliance summary">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <span className="eyebrow">Personalized Summary</span>
                <h3 className="font-display text-base font-semibold text-foreground mt-0.5">
                  Your CHED Compliance Summary
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on your most recent recommendation:{" "}
                  <span className="font-medium text-foreground">
                    {latestWithChed.recommendedProgram}
                  </span>
                  {studentTrack && (
                    <>
                      {" "}· Track:{" "}
                      <span className="font-medium text-foreground">{studentTrack}</span>
                    </>
                  )}
                </p>
              </div>
              <Badge
                className={`${statusClass(latestWithChed.ched.complianceStatus)} text-xs shrink-0`}
              >
                {latestWithChed.ched.complianceStatus} · {latestWithChed.ched.overallCompliance}%
              </Badge>
            </div>

            <dl className="divide-y divide-border">
              <SummaryRow icon={ScrollText} label="CMO Reference">
                <div className="text-sm text-foreground">{latestWithChed.ched.cmo}</div>
                <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {latestWithChed.ched.cmoTitle}
                </div>
              </SummaryRow>
              <SummaryRow icon={Scale} label="PQF Level">
                <span className="font-display font-semibold text-foreground">
                  Level {latestWithChed.ched.pqfLevel}
                </span>
              </SummaryRow>
              <SummaryRow icon={ScrollText} label="Program Duration">
                <span className="text-sm text-foreground">{latestWithChed.ched.duration}</span>
              </SummaryRow>
              <SummaryRow icon={Compass} label="Aligned SHS Tracks">
                <div className="flex flex-wrap gap-1">
                  {latestWithChed.ched.alignedTracks.map((t) => (
                    <Badge
                      key={t}
                      variant="outline"
                      className="status-neutral text-[0.625rem] font-normal"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>
              </SummaryRow>
              <SummaryRow icon={Compass} label="Track Alignment">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="stat-value text-2xl">
                    {latestWithChed.ched.trackAlignment.score}%
                  </span>
                  <Badge
                    className={`${statusClass(latestWithChed.ched.trackAlignment.status)} text-xs`}
                  >
                    {latestWithChed.ched.trackAlignment.status}
                  </Badge>
                </div>
              </SummaryRow>
              <SummaryRow icon={FileCheck} label="Subject Compliance">
                {(() => {
                  const total = latestWithChed.ched.subjectCompliance.length;
                  const met = latestWithChed.ched.subjectCompliance.filter((s) => s.met).length;
                  const pct = total > 0 ? Math.round((met / total) * 100) : 0;
                  return (
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="stat-value text-2xl">{pct}%</span>
                      <span className="text-xs text-muted-foreground">
                        {met} of {total} related subjects met
                      </span>
                    </div>
                  );
                })()}
              </SummaryRow>
              <SummaryRow icon={ShieldCheck} label="Overall CHED Compliance">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="stat-value text-3xl">
                    {latestWithChed.ched.overallCompliance}%
                  </span>
                  <Progress
                    value={latestWithChed.ched.overallCompliance}
                    className="h-1.5 flex-1 min-w-[8rem] max-w-[16rem]"
                  />
                  <span className="text-xs text-muted-foreground">
                    {latestWithChed.ched.complianceStatus}
                  </span>
                </div>
              </SummaryRow>
            </dl>

            {/* Subject compliance sub-table */}
            <div className="px-5 py-4 border-t border-border">
              <div className="eyebrow mb-2 flex items-center gap-1.5">
                <FileCheck className="w-3 h-3" /> CHED-Related Subjects
                <span className="text-muted-foreground/70 normal-case font-normal">
                  (benchmark ≥ 80)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[28rem]">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th
                        scope="col"
                        className="py-1.5 pr-3 font-medium text-xs uppercase tracking-wide text-muted-foreground"
                      >
                        Subject
                      </th>
                      <th
                        scope="col"
                        className="py-1.5 px-3 font-medium text-xs uppercase tracking-wide text-muted-foreground text-right"
                      >
                        Grade
                      </th>
                      <th
                        scope="col"
                        className="py-1.5 pl-3 font-medium text-xs uppercase tracking-wide text-muted-foreground text-right"
                      >
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {latestWithChed.ched.subjectCompliance.map((s, i) => (
                      <tr key={i}>
                        <td className="py-1.5 pr-3 text-foreground">{s.subject}</td>
                        <td className="py-1.5 px-3 text-right text-muted-foreground">
                          {s.grade > 0 ? (
                            <span className="font-display font-semibold text-foreground">
                              {s.grade}
                            </span>
                          ) : (
                            "Not taken"
                          )}
                        </td>
                        <td className="py-1.5 pl-3 text-right">
                          {s.met ? (
                            <span className="inline-flex items-center gap-1 status-success rounded px-1.5 py-0.5 text-[0.625rem] font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> Met
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 status-danger rounded px-1.5 py-0.5 text-[0.625rem] font-semibold">
                              <XCircle className="w-3 h-3" /> Not Met
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary note */}
            <div className="px-5 py-4 border-t border-border bg-secondary/30 flex items-start gap-2">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <span className="text-xs text-muted-foreground leading-relaxed">
                {latestWithChed.ched.summary}
              </span>
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="No CHED compliance summary yet">
          <div className="bg-card border border-border rounded-lg p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="icon-tile icon-tile-warning h-10 w-10 shrink-0">
              <Info className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display font-semibold text-sm text-foreground">
                No CHED compliance summary yet
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Generate a program recommendation to see your personalized CHED compliance assessment
                here.
              </p>
            </div>
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
              onClick={() => navigate("student-recommendations")}
            >
              Get Recommendation
            </Button>
          </div>
        </section>
      )}

      {/* Track coverage stat — inline serif numerals with labels */}
      {trackCoverage && (
        <section aria-label="Track coverage">
          <div className="bg-card border border-border rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3 shrink-0">
              <span className="icon-tile h-9 w-9">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <span className="eyebrow">Your Track</span>
                <div className="font-display font-semibold text-foreground text-lg leading-none mt-0.5">
                  {studentTrack || "—"}
                </div>
              </div>
            </div>
            <div className="hidden sm:block w-px h-10 bg-border" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <span className="stat-value text-3xl">{trackCoverage.aligned}</span>
              <span className="text-xs text-muted-foreground leading-tight">
                of {trackCoverage.total} CHED-recognized
                <br className="hidden sm:block" /> programs aligned
              </span>
            </div>
            <div className="hidden sm:block w-px h-10 bg-border" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <span className="stat-value text-3xl">{trackCoverage.adjacent}</span>
              <span className="text-xs text-muted-foreground leading-tight">
                adjacent programs
                <br className="hidden sm:block" /> possible with bridging
              </span>
            </div>
            <div className="hidden sm:block w-px h-10 bg-border" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <span className="stat-value text-3xl">{trackCoverage.pct}%</span>
              <span className="text-xs text-muted-foreground leading-tight">
                coverage of the
                <br className="hidden sm:block" /> program catalog
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Program directory — searchable table */}
      <section aria-label="CHED-recognized program directory">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <div>
                <span className="eyebrow">Program Directory</span>
                <h3 className="font-display text-base font-semibold text-foreground mt-0.5">
                  CHED-Recognized Programs
                </h3>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {filteredPrograms.length} of {allPrograms.length} programs
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Browse all {allPrograms.length} programs with their governing CMO, PQF level, duration,
              and aligned SHS tracks. Click a row to view full program details.
            </p>
            <div className="relative mt-3 max-w-md">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search by program, CMO, or track…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 bg-card border-border"
                aria-label="Search CHED programs"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[44rem]">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-xs uppercase tracking-wide text-muted-foreground font-medium"
                  >
                    Program
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-left text-xs uppercase tracking-wide text-muted-foreground font-medium"
                  >
                    CMO
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-left text-xs uppercase tracking-wide text-muted-foreground font-medium"
                  >
                    PQF Level
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-left text-xs uppercase tracking-wide text-muted-foreground font-medium"
                  >
                    Track Alignment
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-xs uppercase tracking-wide text-muted-foreground font-medium"
                  >
                    Compliance %
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPrograms.map((program) => (
                  <ProgramRow
                    key={program}
                    program={program}
                    info={getChedInfo(program)}
                    studentTrack={studentTrack}
                  />
                ))}
                {filteredPrograms.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                    >
                      No programs match “{query}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* General CHED requirements — numbered list */}
      <section aria-label="General CHED requirements">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <span className="eyebrow">All Programs</span>
            <h3 className="font-display text-base font-semibold text-foreground mt-0.5">
              General CHED Requirements
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Apply to all CHED-recognized baccalaureate programs (per CMO No. 46 s.2012 and CMO No. 20
              s.2013).
            </p>
          </div>
          <ol className="divide-y divide-border">
            {CHED_GENERAL_GUIDELINES.map((g, i) => (
              <li key={i} className="px-5 py-3 flex items-start gap-3">
                <span className="process-numeral text-sm shrink-0 w-6 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-foreground/90 leading-relaxed">{g}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Methodology & CHED Citations — bibliography-style list */}
      <section aria-label="Methodology and CHED citations">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <span className="eyebrow">Methodology</span>
            <h3 className="font-display text-base font-semibold text-foreground mt-0.5">
              Methodology &amp; CHED Citations
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              PathOptima does not use a CHED-published algorithm — CHED publishes frameworks and
              policies, not a scoring formula. Each scoring component below is derived from and cited to
              a specific CHED instrument, then blended with our ML model for personalization.
            </p>
          </div>
          <ol className="divide-y divide-border">
            {METHODOLOGY_ROWS.map((row, i) => {
              const Icon = row.icon;
              return (
                <li key={i} className="px-5 py-4 flex items-start gap-4">
                  <span className="process-numeral text-2xl shrink-0 w-10">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h4 className="font-display font-semibold text-sm text-foreground">
                        {row.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className="status-neutral text-[0.625rem] font-normal"
                      >
                        {row.weight}
                      </Badge>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed mt-1.5">{row.body}</p>
                    <div className="mt-2 flex items-start gap-1.5 text-[0.6875rem] text-muted-foreground">
                      <FileCheck className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>
                        <span className="font-medium">CHED basis:</span> {row.cite}
                      </span>
                    </div>
                  </div>
                  <span className="icon-tile icon-tile-neutral h-8 w-8 shrink-0 hidden sm:inline-flex">
                    <Icon className="h-4 w-4" />
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="px-5 py-4 border-t border-border bg-secondary/30 flex items-start gap-2">
            <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-xs text-muted-foreground leading-relaxed">
              This methodology operationalizes CHED&rsquo;s official frameworks (PQF, OBE, per-program
              PSGs, SHS track mapping) into a transparent, auditable scoring system. All CHED-derived
              rules are citeable to a specific CMO; the ML layer is clearly labeled as
              PathOptima&rsquo;s own and is tunable by administrators.
            </span>
          </div>
        </div>
      </section>

      {/* Reference footer */}
      <div className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed px-1">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          CHED alignment data references Philippine Commission on Higher Education Memorandum Orders
          (CMOs) and the Philippine Qualifications Framework (PQF, CMO No. 23, s. 2016). SHS track
          mapping follows DepEd Order No. 36, s. 2016. Benchmarks (subject grade ≥ 80) reflect typical
          CHED-aligned admission expectations; individual HEIs may set higher thresholds.
        </span>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Summary row — definition-list entry (dt label left, dd value right)
// ---------------------------------------------------------------------------
function SummaryRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Compass;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 items-start sm:items-center">
      <dt className="eyebrow flex items-center gap-1.5">
        <Icon className="w-3 h-3" /> {label}
      </dt>
      <dd className="sm:col-span-2 min-w-0">{children}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Program row — one row in the directory table + expandable detail row
// ---------------------------------------------------------------------------
function ProgramRow({
  program,
  info,
  studentTrack,
}: {
  program: string;
  info: ReturnType<typeof getChedInfo>;
  studentTrack: string;
}) {
  const [open, setOpen] = useState(false);
  const ta = studentTrack ? computeChedTrackAlignment(studentTrack, program) : null;
  return (
    <>
      <tr
        className="hover:bg-secondary/40 transition-colors cursor-pointer"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <td className="px-5 py-3 align-top">
          <div className="flex items-start gap-2">
            <ChevronDown
              className={`w-4 h-4 text-muted-foreground shrink-0 mt-0.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="font-medium text-foreground">{program}</div>
              <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1 max-w-[36ch]">
                {info.cmoTitle}
              </div>
            </div>
          </div>
        </td>
        <td className="px-3 py-3 align-top text-xs text-muted-foreground whitespace-nowrap">
          {info.cmo}
        </td>
        <td className="px-3 py-3 align-top">
          <span className="font-display font-semibold text-foreground">Level {info.pqfLevel}</span>
        </td>
        <td className="px-3 py-3 align-top">
          {ta ? (
            <Badge className={`${statusClass(ta.status)} text-[0.625rem]`}>
              {ta.status} · {ta.score}%
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">
              {info.alignedTracks.join(", ")}
            </span>
          )}
        </td>
        <td className="px-5 py-3 align-top">
          {ta ? (
            <div className="flex items-center gap-2 min-w-[10ch]">
              <Progress value={ta.score} className="h-1.5 flex-1" />
              <span className="font-display font-semibold text-xs text-foreground tabular-nums w-10 text-right">
                {ta.score}%
              </span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">No track set</span>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={5} className="px-5 py-4 bg-secondary/30 border-t border-border">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailField icon={Scale} label="PQF Level">
                Level {info.pqfLevel}
              </DetailField>
              <DetailField icon={ScrollText} label="Duration">
                {info.duration}
              </DetailField>
              {info.professionalLicense && (
                <DetailField icon={Award} label="Professional License">
                  {info.professionalLicense}
                </DetailField>
              )}
              {info.coeField && (
                <DetailField icon={ShieldCheck} label="CHED COE / COD Field">
                  {info.coeField}
                </DetailField>
              )}
            </div>

            <div className="mt-4">
              <div className="eyebrow mb-1.5 flex items-center gap-1.5">
                <Compass className="w-3 h-3" /> Aligned SHS Tracks
              </div>
              <div className="flex flex-wrap gap-1">
                {info.alignedTracks.map((t) => (
                  <Badge
                    key={t}
                    variant="outline"
                    className="status-neutral text-[0.625rem] font-normal"
                  >
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <div className="eyebrow mb-1.5 flex items-center gap-1.5">
                <FileCheck className="w-3 h-3" /> Related SHS Subjects
              </div>
              <div className="flex flex-wrap gap-1">
                {info.relatedSubjects.map((s) => (
                  <Badge key={s} variant="outline" className="text-[0.625rem] font-normal">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            {info.guidelines.length > 0 && (
              <div className="mt-3">
                <div className="eyebrow mb-1.5 flex items-center gap-1.5">
                  <ScrollText className="w-3 h-3" /> Program Guidelines
                </div>
                <ol className="space-y-1">
                  {info.guidelines.map((g, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed">
                      <span className="process-numeral text-[0.625rem] shrink-0 mt-0.5 w-4 tabular-nums">
                        {i + 1}
                      </span>
                      <span className="text-foreground/80">{g}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Detail field — small bordered metadata box inside the expanded program row
// ---------------------------------------------------------------------------
function DetailField({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Compass;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-2.5 rounded-md bg-card border border-border">
      <div className="eyebrow flex items-center gap-1">
        <Icon className="w-3 h-3" /> {label}
      </div>
      <div className="text-xs text-foreground mt-1 leading-relaxed">{children}</div>
    </div>
  );
}
