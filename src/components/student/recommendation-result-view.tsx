"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  TrendingUp, Award, AlertTriangle, GitBranch, Briefcase, CheckCircle2, Target,
  Clock, Map, BookOpen, GraduationCap, DollarSign, Building2, Rocket, Lightbulb,
  Layers, LineChart, ArrowRight, Star, Compass, Wrench, ScrollText,
  Landmark, FileCheck, ShieldCheck, XCircle, Info,
  Heart, Scale, Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const CHART_COLORS = ["#95271D", "#C44521", "#E89B3C", "#B98A2E", "#6B4A2B", "#D4A537", "#B33B2A"];

/**
 * Shared, presentational view of a full recommendation result.
 *
 * Used by BOTH:
 *   - src/components/student/recommendations.tsx  (live result after generation)
 *   - src/components/student/history.tsx          (history replay modal)
 *
 * This guarantees that a recommendation viewed in History is byte-for-byte
 * identical to the one shown on the Recommendations page.
 *
 * Props:
 *   recommendation  — the full recommendation object (from generateRecommendation()
 *                     or from RecommendationResult.fullData)
 *   actions         — optional ReactNode rendered in the hero's action row
 *                     (e.g. "Download Full Report" / "View History" buttons)
 *   compact         — when true, reduces top/bottom padding for use inside
 *                     constrained containers (e.g. a modal scroll area)
 */
export function RecommendationResultView({
  recommendation: r,
  actions,
  compact = false,
}: {
  recommendation: any;
  actions?: ReactNode;
  compact?: boolean;
}) {
  if (!r) return null;

  return (
    <div className={compact ? "space-y-5" : "space-y-6"}>
      {/* Top recommendation hero */}
      <Card className="glass-strong border-border hero-shadow overflow-hidden relative">
        <CardContent className={compact ? "p-5 sm:p-6 relative" : "p-6 sm:p-8 relative"}>
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge className="bg-primary text-primary-foreground">
                  <Target className="w-3 h-3 mr-1" /> Top Recommendation
                </Badge>
                <Badge variant="secondary" className="glass">{r.matchingTrack} Track</Badge>
                <Badge className={
                  r.demandLevel === "Very High" ? "status-success" :
                  r.demandLevel === "High" ? "status-info" :
                  r.demandLevel === "Moderate" ? "status-warning" :
                  "status-neutral"
                }>
                  <Rocket className="w-3 h-3 mr-1" /> {r.demandLevel} Demand
                </Badge>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">{r.program}</h2>
              <p className="text-sm text-muted-foreground max-w-2xl mb-3">{r.fullDescription}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-muted-foreground" /> {r.duration}</span>
                <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-muted-foreground" /> {r.industries.length} Industries</span>
                <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-muted-foreground" /> {r.careers.length} Career Paths</span>
              </div>
            </div>
            <div className="text-center shrink-0">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(122,92,68,0.15)" strokeWidth="10" />
                  <motion.circle
                    cx="60" cy="60" r="50" fill="none" stroke="var(--chart-1)" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(r.confidence / 100) * 314} 314`}
                    initial={{ strokeDasharray: "0 314" }}
                    animate={{ strokeDasharray: `${(r.confidence / 100) * 314} 314` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="stat-value text-3xl">{r.confidence}%</div>
                  <div className="eyebrow mt-1">Confidence</div>
                </div>
              </div>
            </div>
          </div>

          {actions && (
            <div className="mt-6 flex flex-wrap gap-2">{actions}</div>
          )}
        </CardContent>
      </Card>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass border-border card-shadow stat-tile">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="eyebrow">Duration</span>
              <span className="icon-tile icon-tile-neutral h-7 w-7 rounded-md"><Clock className="w-3.5 h-3.5" /></span>
            </div>
            <div className="stat-value text-base mt-2">{r.duration}</div>
          </CardContent>
        </Card>
        <Card className="glass border-border card-shadow stat-tile">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="eyebrow">Demand</span>
              <span className="icon-tile icon-tile-neutral h-7 w-7 rounded-md"><TrendingUp className="w-3.5 h-3.5" /></span>
            </div>
            <div className="stat-value text-base mt-2">{r.demandLevel}</div>
          </CardContent>
        </Card>
        <Card className="glass border-border card-shadow stat-tile">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="eyebrow">Entry Salary</span>
              <span className="icon-tile icon-tile-neutral h-7 w-7 rounded-md"><DollarSign className="w-3.5 h-3.5" /></span>
            </div>
            <div className="stat-value text-sm mt-2 leading-tight">{r.salaryRange.entry}</div>
          </CardContent>
        </Card>
        <Card className="glass border-border card-shadow stat-tile">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="eyebrow">Best For</span>
              <span className="icon-tile icon-tile-neutral h-7 w-7 rounded-md"><Star className="w-3.5 h-3.5" /></span>
            </div>
            <div className="stat-value text-sm mt-2">{r.bestForTracks.join(", ")}</div>
          </CardContent>
        </Card>
      </div>

      {/* Top 5 programs */}
      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Top 5 program matches
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {r.topPrograms.map((p: any, i: number) => (
            <motion.div
              key={p.program}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium truncate">{p.program}</span>
                  <span className="font-semibold">{p.confidence}%</span>
                </div>
                <Progress value={p.confidence} className="h-1.5" />
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Explanation + Match Analysis */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-primary" /> How this recommendation was formed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">{r.explanation}</p>
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-1 mb-2 text-success">
                <Award className="w-4 h-4" /> Strengths
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {r.strengths.map((s: string) => (
                  <Badge key={s} className="status-success">{s}</Badge>
                ))}
              </div>
            </div>
            {r.weaknesses && r.weaknesses.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1 mb-2 text-warning">
                  <AlertTriangle className="w-4 h-4" /> Areas for Improvement
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {r.weaknesses.map((s: string) => (
                    <Badge key={s} className="status-warning">{s}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subject Match Analysis */}
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Compass className="w-4 h-4 text-primary" /> Subject Match Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {r.matchAnalysis?.map((m: any, i: number) => (
                <motion.div
                  key={m.subject}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{m.subject}</span>
                      <span className="text-sm font-bold">{m.grade}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted/40 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            m.level === "Excellent" ? "bg-success" :
                            m.level === "Good" ? "bg-info" :
                            m.level === "Average" ? "bg-warning" :
                            "bg-destructive"
                          }`}
                          style={{ width: `${m.grade}%` }}
                        />
                      </div>
                      <Badge className={`text-xs shrink-0 ${
                        m.relevance === "Critical" ? "status-info" :
                        m.relevance === "High" ? "status-neutral" :
                        "status-neutral"
                      }`}>
                        {m.relevance}
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Career Path Roadmap */}
      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Map className="w-4 h-4 text-primary" /> Career Path Roadmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {r.careerPath.map((stage: any, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex gap-4 pb-6 last:pb-0 relative"
              >
                {i < r.careerPath.length - 1 && (
                  <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-border" />
                )}
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 bg-secondary text-foreground">
                  <span className="text-xs font-bold">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">{stage.role}</h4>
                    <Badge variant="secondary" className="text-xs">{stage.level}</Badge>
                    <Badge variant="outline" className="text-xs">{stage.years}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{stage.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Salary + Industry Outlook */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" /> Salary Expectations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { label: "Entry Level", value: r.salaryRange.entry, color: CHART_COLORS[2], width: "33%" },
                { label: "Mid Career", value: r.salaryRange.mid, color: CHART_COLORS[3], width: "66%" },
                { label: "Senior/Executive", value: r.salaryRange.senior, color: CHART_COLORS[4], width: "100%" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="font-semibold text-xs">{s.value}</span>
                  </div>
                  <div className="h-2 bg-muted/40 rounded-full overflow-hidden">
                    <div className="h-full" style={{ width: s.width, backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <LineChart className="w-4 h-4 text-primary" /> Industry Outlook
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed mb-4">{r.outlook}</p>
            <div className="flex flex-wrap gap-1.5">
              {r.industries.map((ind: string) => (
                <Badge key={ind} variant="secondary" className="text-xs border-border bg-secondary">
                  <Building2 className="w-3 h-3 mr-1" /> {ind}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Core Skills + Skills to Develop */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" /> Core Skills You&rsquo;ll Learn
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {r.coreSkills.map((s: string) => (
                <Badge key={s} variant="secondary" className="bg-secondary text-foreground text-xs">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wrench className="w-4 h-4 text-primary" /> Skills to Develop
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {r.skillsToDevelop.map((s: string) => (
                <Badge key={s} className="status-warning text-xs">
                  <Lightbulb className="w-3 h-3 mr-1" /> {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Curriculum + Prerequisites */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> Curriculum Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {r.curriculum.map((c: string, i: number) => (
                <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg hover:bg-secondary">
                  <div className="w-6 h-6 rounded bg-secondary text-foreground flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                  <span className="pt-0.5">{c}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary" /> Prerequisites & Requirements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {r.prerequisites.map((p: string, i: number) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span>{p}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certifications + Further Study */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" /> Recommended Certifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {r.certifications.map((c: string, i: number) => (
                <div key={i} className="flex items-center gap-2 text-sm p-2 rounded-lg border border-border bg-secondary/60">
                  <Award className="w-4 h-4 text-primary shrink-0" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary" /> Further Study Options
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {r.furtherStudy.map((f: string, i: number) => (
                <div key={i} className="flex items-center gap-2 text-sm p-2 rounded-lg border border-border bg-secondary/60">
                  <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actionable Guidelines */}
      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-primary" /> Actionable Guidelines for Success
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {r.guidelines.map((g: string, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-3 p-3 rounded-lg border border-border bg-secondary/60"
              >
                <div className="w-7 h-7 rounded-lg bg-secondary text-foreground flex items-center justify-center text-xs font-bold shrink-0">
                  {i + 1}
                </div>
                <span className="text-sm leading-relaxed pt-0.5">{g}</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Suitable Careers */}
      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-primary" /> Suitable Career Paths
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {r.careers.map((c: string, i: number) => (
              <motion.div
                key={c}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2 p-3 rounded-lg border border-border bg-secondary/60"
              >
                <div className="icon-tile icon-tile-neutral h-8 w-8 shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">{c}</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Decision path */}
      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-primary" /> Decision path
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {r.decisionPath.map((p: string, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-2 text-xs"
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${p.startsWith("Leaf") ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                  {p.startsWith("Leaf") ? <CheckCircle2 className="w-3 h-3" /> : i + 1}
                </div>
                <div className="font-mono pt-0.5 leading-relaxed">{p}</div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Interest & Aptitude Fit (Multi-Dimensional Profile) */}
      {r.profileFit && (
        <Card className="glass border-border card-shadow overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Heart className="w-4 h-4 text-primary" /> Interest &amp; Aptitude Fit
              <Badge className={
                r.profileFit.overallScore >= 75 ? "status-success text-xs" :
                r.profileFit.overallScore >= 55 ? "status-info text-xs" :
                "status-warning text-xs"
              }>
                {r.profileFit.overallScore >= 75 ? "Strong Fit" :
                 r.profileFit.overallScore >= 55 ? "Moderate Fit" : "Developing Fit"} · {r.profileFit.overallScore}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Top: overall score + RIASEC code comparison */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-secondary/30 p-4">
                <div className="eyebrow mb-2">Overall Fit Score</div>
                <div className="flex items-center gap-3">
                  <div className="stat-value text-3xl">{r.profileFit.overallScore}</div>
                  <div className="text-xs text-muted-foreground">/ 100</div>
                </div>
                <Progress
                  value={r.profileFit.overallScore}
                  className="h-2 mt-3"
                />
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Blended from your RIASEC interests, career goals, self-assessed
                  strengths, and work values — matched against this program's
                  ideal student profile.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-4">
                <div className="eyebrow mb-2">Holland Code Comparison</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Your code:</span>
                    <div className="flex gap-0.5">
                      {r.profileFit.studentRiasecTop3.map((dim: string) => (
                        <span key={dim} className="w-6 h-6 rounded-md bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                          {dim}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Program:</span>
                    <div className="flex gap-0.5">
                      {r.profileFit.programRiasecCode.map((dim: string) => (
                        <span key={dim} className="w-6 h-6 rounded-md border border-primary/40 text-primary text-xs font-bold flex items-center justify-center bg-primary/5">
                          {dim}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">
                  R=Realistic · I=Investigative · A=Artistic · S=Social · E=Enterprising · C=Conventional
                </p>
              </div>
            </div>

            {/* Sub-score breakdown */}
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-3">
                <Sparkles className="w-4 h-4 text-primary" /> Fit Breakdown
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <FitBar
                  icon={Heart}
                  label="RIASEC Interests"
                  score={r.profileFit.riasecScore}
                  weight="35%"
                  color="#95271D"
                />
                <FitBar
                  icon={Target}
                  label="Career Goals"
                  score={r.profileFit.careerGoalsScore}
                  weight="25%"
                  color="#C44521"
                />
                <FitBar
                  icon={Wrench}
                  label="Strengths"
                  score={r.profileFit.strengthsScore}
                  weight="25%"
                  color="#E89B3C"
                />
                <FitBar
                  icon={Scale}
                  label="Work Values"
                  score={r.profileFit.workValuesScore}
                  weight="15%"
                  color="#6B4A2B"
                />
              </div>
            </div>

            {/* Summary text */}
            <div className="rounded-lg bg-secondary/40 border border-border p-3">
              <span className="text-xs text-muted-foreground leading-relaxed">
                {r.profileFit.summary}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* CHED Compliance & Alignment */}
      {r.ched && (
        <Card className="glass border-border card-shadow">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Landmark className="w-4 h-4 text-primary" /> CHED Compliance &amp; Alignment
              <Badge
                className={
                  r.ched.complianceStatus === "Fully Compliant"
                    ? "status-success text-xs"
                    : r.ched.complianceStatus === "Partially Compliant"
                    ? "status-warning text-xs"
                    : "status-danger text-xs"
                }
              >
                {r.ched.complianceStatus} · {r.ched.overallCompliance}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* CMO reference */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary border border-border">
              <FileCheck className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-foreground">{r.ched.cmo}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{r.ched.cmoTitle}</div>
              </div>
            </div>

            {/* Quick facts grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg border border-border bg-secondary/60 stat-tile">
                <div className="eyebrow flex items-center gap-1"><Layers className="w-3 h-3" /> PQF Level</div>
                <div className="stat-value text-sm mt-1">Level {r.ched.pqfLevel}</div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-secondary/60 stat-tile">
                <div className="eyebrow flex items-center gap-1"><Clock className="w-3 h-3" /> Duration</div>
                <div className="stat-value text-sm mt-1">{r.ched.duration}</div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-secondary/60 stat-tile">
                <div className="eyebrow flex items-center gap-1"><Map className="w-3 h-3" /> Aligned Tracks</div>
                <div className="stat-value text-sm mt-1">{r.ched.alignedTracks.join(", ")}</div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-secondary/60 stat-tile">
                <div className="eyebrow flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> License</div>
                <div className="stat-value text-sm mt-1">{r.ched.professionalLicense || "No government licensure"}</div>
              </div>
            </div>

            {/* Track alignment */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-muted-foreground" /> Track Alignment (CHED)
                </span>
                <Badge
                  className={
                    r.ched.trackAlignment.status === "Aligned"
                      ? "status-success text-xs"
                      : r.ched.trackAlignment.status === "Adjacent"
                      ? "status-warning text-xs"
                      : "status-danger text-xs"
                  }
                >
                  {r.ched.trackAlignment.status} · {r.ched.trackAlignment.score}%
                </Badge>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${r.ched.trackAlignment.score}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Subject compliance */}
            <div>
              <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-muted-foreground" /> CHED-Related Subject Compliance
                <span className="text-xs text-muted-foreground font-normal">(benchmark ≥ 80)</span>
              </div>
              <div className="space-y-1.5">
                {r.ched.subjectCompliance.map((s: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border bg-secondary/60 text-sm">
                    <span className="font-medium">{s.subject}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{s.grade > 0 ? `Grade: ${s.grade}` : "Not taken"}</span>
                      {s.met ? (
                        <Badge className="status-success text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Met
                        </Badge>
                      ) : (
                        <Badge className="status-danger text-xs">
                          <XCircle className="w-3 h-3 mr-1" /> Not Met
                        </Badge>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary border border-border text-sm">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <span className="text-muted-foreground leading-relaxed">{r.ched.summary}</span>
            </div>

            {/* CHED program-specific guidelines */}
            <div>
              <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <ScrollText className="w-4 h-4 text-muted-foreground" /> CHED Program-Specific Guidelines
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {r.ched.programGuidelines.map((g: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg border border-border bg-secondary/60">
                    <div className="w-5 h-5 rounded bg-secondary text-foreground flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                    <span className="pt-0.5 leading-relaxed">{g}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CHED general guidelines */}
            <div>
              <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-muted-foreground" /> General CHED Requirements (All Programs)
              </div>
              <div className="space-y-1.5">
                {r.ched.generalGuidelines.map((g: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg border border-border bg-secondary/60">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{g}</span>
                  </div>
                ))}
              </div>
            </div>

            {r.ched.coeField && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary border border-border text-xs text-muted-foreground">
                <Award className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                <span>CHED recognizes Centers of Excellence (COE) / Centers of Development (COD) in <span className="font-medium text-foreground">{r.ched.coeField}</span>. Enrolling in a COE/COD institution ensures curriculum quality aligned with CHED standards.</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helper: Fit bar for the Interest & Aptitude Fit breakdown
// ---------------------------------------------------------------------------
function FitBar({
  icon: Icon, label, score, weight, color,
}: {
  icon: any;
  label: string;
  score: number;
  weight: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="text-sm font-medium">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-base font-bold tabular-nums">{score}</span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <div className="relative h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <div className="text-[10px] text-muted-foreground mt-1.5">Weight: {weight} of overall fit</div>
    </div>
  );
}
