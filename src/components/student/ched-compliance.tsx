"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Landmark, FileCheck, Layers, Clock, Map, ShieldCheck, Compass, BookOpen,
  CheckCircle2, XCircle, Info, ScrollText, Award, Search, ChevronDown, Cpu,
  GitBranch, Scale,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Hero — what CHED compliance means */}
      <Card className="glass-strong border-border hero-shadow overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="icon-tile h-12 w-12 shrink-0">
              <Landmark className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="eyebrow-strong mb-1.5 inline-block">CHED Alignment</span>
              <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight mb-2">
                Commission on Higher Education Compliance
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                PathOptima aligns every recommendation with Philippine CHED Memorandum Orders (CMOs)
                and the Philippine Qualifications Framework (PQF). This page shows how your SHS track
                and grades map to CHED-recognized programs, governing policies, and admission requirements.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {["CMO No. 23, s. 2016 (PQF)", "CMO No. 46, s. 2012 (OBE)", "CMO No. 20, s. 2013 (GEC)", "DepEd DO No. 36, s. 2016 (SHS)"].map((ref) => (
                  <Badge key={ref} variant="outline" className="status-neutral text-[0.6875rem] font-normal">
                    <FileCheck className="w-3 h-3 mr-1" /> {ref}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personalized compliance summary */}
      {latestWithChed?.ched ? (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 flex-wrap">
              <Compass className="w-4 h-4 text-primary" /> Your CHED Compliance Summary
              <Badge
                className={
                  latestWithChed.ched.complianceStatus === "Fully Compliant"
                    ? "status-success text-xs"
                    : latestWithChed.ched.complianceStatus === "Partially Compliant"
                    ? "status-warning text-xs"
                    : "status-danger text-xs"
                }
              >
                {latestWithChed.ched.complianceStatus} · {latestWithChed.ched.overallCompliance}%
              </Badge>
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Based on your most recent recommendation: <span className="font-medium text-foreground">{latestWithChed.recommendedProgram}</span>
              {studentTrack && <> · Track: <span className="font-medium text-foreground">{studentTrack}</span></>}
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Overall compliance ring + track alignment */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-border bg-secondary/60">
                <div className="eyebrow flex items-center gap-1.5 mb-2"><ShieldCheck className="w-3 h-3" /> Overall CHED Compliance</div>
                <div className="flex items-baseline gap-2">
                  <span className="stat-value text-3xl">{latestWithChed.ched.overallCompliance}%</span>
                  <span className="text-xs text-muted-foreground">{latestWithChed.ched.complianceStatus}</span>
                </div>
                <Progress value={latestWithChed.ched.overallCompliance} className="h-1.5 mt-2.5" />
              </div>
              <div className="p-4 rounded-lg border border-border bg-secondary/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="eyebrow flex items-center gap-1.5"><Compass className="w-3 h-3" /> Track Alignment</span>
                  <Badge
                    className={
                      latestWithChed.ched.trackAlignment.status === "Aligned"
                        ? "status-success text-xs"
                        : latestWithChed.ched.trackAlignment.status === "Adjacent"
                        ? "status-warning text-xs"
                        : "status-danger text-xs"
                    }
                  >
                    {latestWithChed.ched.trackAlignment.status}
                  </Badge>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="stat-value text-3xl">{latestWithChed.ched.trackAlignment.score}%</span>
                </div>
                <Progress value={latestWithChed.ched.trackAlignment.score} className="h-1.5 mt-2.5" />
              </div>
            </div>

            {/* Subject compliance */}
            <div>
              <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-muted-foreground" /> CHED-Related Subject Compliance
                <span className="text-xs text-muted-foreground font-normal">(benchmark ≥ 80)</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {latestWithChed.ched.subjectCompliance.map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card text-sm">
                    <span className="font-medium">{s.subject}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{s.grade > 0 ? `Grade: ${s.grade}` : "Not taken"}</span>
                      {s.met ? (
                        <Badge className="status-success text-xs"><CheckCircle2 className="w-3 h-3 mr-1" /> Met</Badge>
                      ) : (
                        <Badge className="status-danger text-xs"><XCircle className="w-3 h-3 mr-1" /> Not Met</Badge>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary sentence */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary border border-border text-sm">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <span className="text-muted-foreground leading-relaxed">{latestWithChed.ched.summary}</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass border-border card-shadow">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="icon-tile-warning icon-tile h-10 w-10 shrink-0">
              <Info className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm">No CHED compliance summary yet</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Generate a program recommendation to see your personalized CHED compliance assessment here.
              </p>
            </div>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0" onClick={() => navigate("student-recommendations")}>
              Get Recommendation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Track coverage stat */}
      {trackCoverage && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass border-border card-shadow stat-tile">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow">Your Track</span>
                <span className="icon-tile icon-tile-neutral h-8 w-8"><Compass className="h-4 w-4" /></span>
              </div>
              <div className="stat-value text-[1.4rem] leading-none mt-2">{studentTrack || "—"}</div>
              <div className="text-[0.75rem] text-muted-foreground mt-1.5">Senior High School track</div>
            </CardContent>
          </Card>
          <Card className="glass border-border card-shadow stat-tile">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow">Aligned Programs</span>
                <span className="icon-tile icon-tile-success h-8 w-8"><CheckCircle2 className="h-4 w-4" /></span>
              </div>
              <div className="stat-value text-[1.6rem] leading-none mt-2">{trackCoverage.aligned}</div>
              <div className="text-[0.75rem] text-muted-foreground mt-1.5">of {trackCoverage.total} CHED-recognized</div>
            </CardContent>
          </Card>
          <Card className="glass border-border card-shadow stat-tile">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow">Adjacent</span>
                <span className="icon-tile icon-tile-warning h-8 w-8"><Compass className="h-4 w-4" /></span>
              </div>
              <div className="stat-value text-[1.6rem] leading-none mt-2">{trackCoverage.adjacent}</div>
              <div className="text-[0.75rem] text-muted-foreground mt-1.5">possible with bridging</div>
            </CardContent>
          </Card>
          <Card className="glass border-border card-shadow stat-tile">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-1">
                <span className="eyebrow">Track Coverage</span>
                <span className="icon-tile icon-tile-info h-8 w-8"><Map className="h-4 w-4" /></span>
              </div>
              <div className="stat-value text-[1.6rem] leading-none mt-2">{trackCoverage.pct}%</div>
              <div className="text-[0.75rem] text-muted-foreground mt-1.5">of program catalog</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Program directory — searchable */}
      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Landmark className="w-4 h-4 text-primary" /> CHED-Recognized Program Directory
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Browse all {allPrograms.length} programs with their governing CMO, PQF level, duration, and aligned SHS tracks.
          </p>
          <div className="relative mt-3 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search by program, CMO, or track…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 bg-card border-border"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3 max-h-[40rem] overflow-y-auto pr-1">
            {filteredPrograms.map((program) => {
              const info = getChedInfo(program);
              const ta = studentTrack ? computeChedTrackAlignment(studentTrack, program) : null;
              return <ProgramCard key={program} program={program} info={info} trackStatus={ta?.status} trackScore={ta?.score} />;
            })}
            {filteredPrograms.length === 0 && (
              <div className="md:col-span-2 text-center py-10 text-sm text-muted-foreground">
                No programs match “{query}”.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* General CHED requirements */}
      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-primary" /> General CHED Requirements
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            These apply to all CHED-recognized baccalaureate programs (per CMO No. 46 s.2012 and CMO No. 20 s.2013).
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-2.5">
            {CHED_GENERAL_GUIDELINES.map((g, i) => (
              <div key={i} className="flex items-start gap-2.5 text-sm p-3 rounded-lg border border-border bg-secondary/60">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span className="leading-relaxed">{g}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Methodology — how the CHED-aligned scoring works, with citations */}
      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Scale className="w-4 h-4 text-primary" /> Methodology &amp; CHED Citations
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            PathOptima does not use a CHED-published algorithm — CHED publishes frameworks and policies,
            not a scoring formula. Instead, every scoring component below is derived from and cited to a
            specific CHED instrument, then blended with our ML model for personalization.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              icon: Compass,
              title: "Track Alignment Score",
              weight: "30% of final confidence",
              body: "Determines whether the student's SHS track/strand is recognized by CHED as aligned with the program. Direct match = 100%, strand-level/partial match = 65%, no alignment = 30%.",
              cite: "DepEd Order No. 36, s. 2016 (SHS tracks & strands) + CHED per-program admission guidelines in each program's CMO.",
            },
            {
              icon: BookOpen,
              title: "Subject Compliance Check",
              weight: "Adjusts final confidence ±5%",
              body: "For each CHED-related subject, the student's grade is checked against a benchmark of ≥ 80 (typical CHED-aligned admission expectation). Each met subject boosts the score; each unmet subject lowers it.",
              cite: "Program-specific CMOs (e.g. CMO No. 25, s. 2015 for BSCS) define related subjects; benchmark derived from typical HEI admission standards under CHED PSGs.",
            },
            {
              icon: Layers,
              title: "PQF Level Confirmation",
              weight: "Pass/fail floor",
              body: "Confirms the recommended program is a CHED-recognized baccalaureate at Philippine Qualifications Framework Level 6. Programs not at Level 6 are flagged, not scored.",
              cite: "CMO No. 23, s. 2016 — Policies and Standards for the Philippine Qualifications Framework (PQF).",
            },
            {
              icon: Cpu,
              title: "ML Decision Tree (Personalization Layer)",
              weight: "70% of final confidence",
              body: "A decision-tree model trained on SHS academic records maps a student's subject strengths to programs. This layer is PathOptima's own — CHED does not prescribe a matching model. It is blended with the CHED track-alignment score to produce the final confidence.",
              cite: "Not CHED-derived. Trained on PathOptima's dataset; weights and splits are auditable in the Prediction Model page.",
            },
            {
              icon: GitBranch,
              title: "Final Confidence Blend",
              weight: "Output",
              body: "Final confidence = (ML confidence × 0.70) + (CHED track alignment × 0.30), then nudged ±5% by subject compliance. This weighting is a PathOptima design decision favoring personalization while keeping CHED alignment meaningful.",
              cite: "PathOptima design — documented in src/lib/ml/service.ts. Weighting can be tuned by administrators.",
            },
          ].map((row, i) => (
            <div key={i} className="flex items-start gap-3 p-3.5 rounded-lg border border-border bg-secondary/60">
              <div className="icon-tile icon-tile-neutral h-8 w-8 shrink-0">
                <row.icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-1">
                  <span className="font-semibold text-sm">{row.title}</span>
                  <Badge variant="outline" className="status-neutral text-[0.625rem] font-normal">{row.weight}</Badge>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed mb-1.5">{row.body}</p>
                <p className="text-[0.6875rem] text-muted-foreground leading-relaxed flex items-start gap-1.5">
                  <FileCheck className="w-3 h-3 shrink-0 mt-0.5" />
                  <span><span className="font-medium">CHED basis:</span> {row.cite}</span>
                </p>
              </div>
            </div>
          ))}

          {/* Transparency note */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-card border border-border text-xs text-muted-foreground leading-relaxed">
            <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <span>
              CHED does not publish an official student-to-program matching algorithm. The methodology above
              operationalizes CHED's frameworks (PQF, OBE, per-program PSGs, SHS track mapping) into a transparent,
              auditable scoring system. All CHED-derived rules are citeable to a specific CMO; the ML layer is
              clearly labeled as PathOptima's own and is tunable by administrators.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Reference footer */}
      <div className="flex items-start gap-2 p-4 rounded-lg bg-secondary/40 border border-border text-xs text-muted-foreground leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          CHED alignment data references Philippine Commission on Higher Education Memorandum Orders (CMOs)
          and the Philippine Qualifications Framework (PQF, CMO No. 23, s. 2016). SHS track mapping follows
          DepEd Order No. 36, s. 2016. Benchmarks (subject grade ≥ 80) reflect typical CHED-aligned admission
          expectations; individual HEIs may set higher thresholds.
        </span>
      </div>
    </motion.div>
  );
}

function ProgramCard({
  program,
  info,
  trackStatus,
  trackScore,
}: {
  program: string;
  info: ReturnType<typeof getChedInfo>;
  trackStatus?: string;
  trackScore?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden transition-colors hover:border-primary/30">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 p-3.5 text-left"
      >
        <div className="min-w-0">
          <div className="font-semibold text-sm truncate">{program}</div>
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <FileCheck className="w-3 h-3" /> {info.cmo}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {trackStatus && (
            <Badge
              className={
                trackStatus === "Aligned"
                  ? "status-success text-[0.625rem]"
                  : trackStatus === "Adjacent"
                  ? "status-warning text-[0.625rem]"
                  : "status-danger text-[0.625rem]"
              }
            >
              {trackStatus} {trackScore}%
            </Badge>
          )}
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      {open && (
        <div className="px-3.5 pb-3.5 space-y-3 border-t border-border/60 pt-3">
          <p className="text-xs text-muted-foreground leading-relaxed">{info.cmoTitle}</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded-md bg-secondary/60">
              <div className="eyebrow flex items-center gap-1"><Layers className="w-3 h-3" /> PQF Level</div>
              <div className="stat-value text-sm mt-0.5">Level {info.pqfLevel}</div>
            </div>
            <div className="p-2 rounded-md bg-secondary/60">
              <div className="eyebrow flex items-center gap-1"><Clock className="w-3 h-3" /> Duration</div>
              <div className="stat-value text-sm mt-0.5">{info.duration}</div>
            </div>
          </div>
          <div className="p-2 rounded-md bg-secondary/60">
            <div className="eyebrow flex items-center gap-1 mb-1"><Map className="w-3 h-3" /> Aligned SHS Tracks</div>
            <div className="flex flex-wrap gap-1">
              {info.alignedTracks.map((t) => (
                <Badge key={t} variant="outline" className="status-neutral text-[0.625rem] font-normal">{t}</Badge>
              ))}
            </div>
          </div>
          <div className="p-2 rounded-md bg-secondary/60">
            <div className="eyebrow flex items-center gap-1 mb-1"><BookOpen className="w-3 h-3" /> Related SHS Subjects</div>
            <div className="flex flex-wrap gap-1">
              {info.relatedSubjects.map((s) => (
                <Badge key={s} variant="outline" className="text-[0.625rem] font-normal">{s}</Badge>
              ))}
            </div>
          </div>
          {info.professionalLicense && (
            <div className="p-2 rounded-md bg-secondary/60">
              <div className="eyebrow flex items-center gap-1 mb-1"><ShieldCheck className="w-3 h-3" /> Professional License</div>
              <div className="text-xs leading-relaxed">{info.professionalLicense}</div>
            </div>
          )}
          {info.coeField && (
            <div className="flex items-start gap-1.5 p-2 rounded-md bg-secondary/60 text-xs">
              <Award className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
              <span>CHED COE/COD field: <span className="font-medium text-foreground">{info.coeField}</span></span>
            </div>
          )}
          {info.guidelines.length > 0 && (
            <div>
              <div className="eyebrow flex items-center gap-1 mb-1.5"><ScrollText className="w-3 h-3" /> Program Guidelines</div>
              <div className="space-y-1.5">
                {info.guidelines.map((g, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs leading-relaxed">
                    <span className="shrink-0 mt-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary/10 text-primary text-[0.625rem] font-semibold">{i + 1}</span>
                    <span className="text-foreground/80">{g}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
