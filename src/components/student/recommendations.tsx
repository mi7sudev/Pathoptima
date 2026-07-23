"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Sparkles, TrendingUp, Award, AlertTriangle, GitBranch, Briefcase, Download, Save,
  RefreshCw, CheckCircle2, Target, Calculator, Clock, Map, BookOpen, GraduationCap,
  DollarSign, Building2, Rocket, Lightbulb, Layers, LineChart, ArrowRight, Star,
  Compass, Wrench, ScrollText, Users2, TrendingUp as TrendingIcon,
  Landmark, FileCheck, ShieldCheck, XCircle, Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

const SUBJECTS = [
  { key: "english", label: "English" },
  { key: "math", label: "Mathematics" },
  { key: "science", label: "Science" },
  { key: "filipino", label: "Filipino" },
  { key: "ict", label: "ICT" },
  { key: "specializedSubjects", label: "Specialized" },
];

export function StudentRecommendations() {
  const navigate = useRouterStore((s) => s.navigate);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [form, setForm] = useState({
    track: "",
    english: "", math: "", science: "", filipino: "", ict: "", specializedSubjects: "",
  });

  // Auto-calculate GWA from the 6 subject grades
  const computedGWA = useMemo(() => {
    const grades = [form.english, form.math, form.science, form.filipino, form.ict, form.specializedSubjects]
      .map((v) => parseFloat(v))
      .filter((v) => !isNaN(v));
    if (grades.length === 0) return null;
    const sum = grades.reduce((a, b) => a + b, 0);
    return Math.round((sum / grades.length) * 100) / 100;
  }, [form.english, form.math, form.science, form.filipino, form.ict, form.specializedSubjects]);

  useEffect(() => {
    (async () => {
      try {
        const [meRes] = await Promise.all([apiFetch("/api/auth/me")]);
        const p = meRes.profile;
        const a = meRes.academic;
        if (p) {
          setForm((f) => ({ ...f, track: p.track || "" }));
        }
        if (a) {
          setForm((f) => ({
            ...f,
            english: a.english?.toString() || "",
            math: a.math?.toString() || "",
            science: a.science?.toString() || "",
            filipino: a.filipino?.toString() || "",
            ict: a.ict?.toString() || "",
            specializedSubjects: a.specializedSubjects?.toString() || "",
          }));
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault();
    if (!form.track) {
      toast({ title: "Track required", description: "Please select your SHS track.", variant: "destructive" });
      return;
    }
    const required = ["english", "math", "science", "filipino", "ict", "specializedSubjects"];
    for (const k of required) {
      if (!form[k as keyof typeof form]) {
        toast({ title: "Missing grades", description: `Please fill in all subject grades.`, variant: "destructive" });
        return;
      }
    }
    if (computedGWA === null) {
      toast({ title: "Invalid grades", description: "Could not compute GWA from the provided grades.", variant: "destructive" });
      return;
    }
    setGenerating(true);
    setRecommendation(null);
    try {
      const data: any = {
        track: form.track,
        gwa: computedGWA,
        english: parseFloat(form.english),
        math: parseFloat(form.math),
        science: parseFloat(form.science),
        filipino: parseFloat(form.filipino),
        ict: parseFloat(form.ict),
        specializedSubjects: parseFloat(form.specializedSubjects),
        save: true,
      };
      const res = await apiFetch("/api/recommendations/generate", {
        method: "POST",
        body: JSON.stringify(data),
      });
      setRecommendation(res.recommendation);
      toast({ title: "Recommendation generated!", description: `${res.recommendation.program} (${res.recommendation.confidence}%)` });
    } catch (err: any) {
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    } finally { setGenerating(false); }
  }

  function downloadReport() {
    if (!recommendation) return;
    const r = recommendation;
    const report = `
╔══════════════════════════════════════════════════════════════════════╗
║                                                                      ║
║        PATHOPTIMA - COMPREHENSIVE COLLEGE PROGRAM                    ║
║              RECOMMENDATION REPORT                                   ║
║                                                                      ║
╚══════════════════════════════════════════════════════════════════════╝

Generated: ${new Date().toLocaleString()}
Report ID: ${Date.now()}

═══════════════════════════════════════════════════════════════════════
 1. RECOMMENDATION SUMMARY
═══════════════════════════════════════════════════════════════════════

  Recommended Program:  ${r.program}
  Confidence Score:     ${r.confidence}%
  Matching SHS Track:   ${r.matchingTrack}
  Demand Level:         ${r.demandLevel}
  Program Duration:     ${r.duration}
  Best For Tracks:      ${r.bestForTracks.join(", ")}

═══════════════════════════════════════════════════════════════════════
 2. PROGRAM DESCRIPTION
═══════════════════════════════════════════════════════════════════════

${r.fullDescription}

═══════════════════════════════════════════════════════════════════════
 3. AI EXPLANATION - WHY THIS RECOMMENDATION?
═══════════════════════════════════════════════════════════════════════

${r.explanation}

  Strengths:
${r.strengths.map((s: string) => `    ✓ ${s}`).join("\n")}

  Areas for Improvement:
${r.weaknesses.length > 0 ? r.weaknesses.map((s: string) => `    ! ${s}`).join("\n") : "    ✓ No significant weaknesses detected"}

═══════════════════════════════════════════════════════════════════════
 4. SUBJECT MATCH ANALYSIS
═══════════════════════════════════════════════════════════════════════

${r.matchAnalysis.map((m: any) => `  ${m.subject.padEnd(25)} | Grade: ${String(m.grade).padEnd(6)} | Level: ${m.level.padEnd(20)} | Relevance: ${m.relevance}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
 5. TOP 5 RECOMMENDED PROGRAMS
═══════════════════════════════════════════════════════════════════════

${r.topPrograms.map((p: any, i: number) => `  ${i + 1}. ${p.program.padEnd(45)} ${p.confidence}%`).join("\n")}

═══════════════════════════════════════════════════════════════════════
 6. CAREER PATH ROADMAP
═══════════════════════════════════════════════════════════════════════

${r.careerPath.map((s: any, i: number) => `  Stage ${i + 1}: ${s.role} [${s.level}] (${s.years})
    ${s.description}`).join("\n\n")}

═══════════════════════════════════════════════════════════════════════
 7. SUITABLE CAREERS
═══════════════════════════════════════════════════════════════════════

${r.careers.map((c: string, i: number) => `  ${i + 1}. ${c}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
 8. SALARY EXPECTATIONS
═══════════════════════════════════════════════════════════════════════

  Entry Level:          ${r.salaryRange.entry}
  Mid Career:           ${r.salaryRange.mid}
  Senior/Executive:     ${r.salaryRange.senior}

═══════════════════════════════════════════════════════════════════════
 9. INDUSTRY OUTLOOK
═══════════════════════════════════════════════════════════════════════

${r.outlook}

  Target Industries:
${r.industries.map((ind: string) => `    • ${ind}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
10. CORE SKILLS YOU'LL LEARN
═══════════════════════════════════════════════════════════════════════

${r.coreSkills.map((s: string) => `  ✓ ${s}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
11. SKILLS TO DEVELOP
═══════════════════════════════════════════════════════════════════════

${r.skillsToDevelop.map((s: string) => `  → ${s}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
12. CURRICULUM OVERVIEW
═══════════════════════════════════════════════════════════════════════

${r.curriculum.map((c: string, i: number) => `  ${i + 1}. ${c}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
13. PREREQUISITES & REQUIREMENTS
═══════════════════════════════════════════════════════════════════════

${r.prerequisites.map((p: string) => `  • ${p}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
14. RECOMMENDED CERTIFICATIONS
═══════════════════════════════════════════════════════════════════════

${r.certifications.map((c: string) => `  ★ ${c}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
15. FURTHER STUDY OPTIONS
═══════════════════════════════════════════════════════════════════════

${r.furtherStudy.map((f: string) => `  → ${f}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
16. ACTIONABLE GUIDELINES FOR SUCCESS
═══════════════════════════════════════════════════════════════════════

${r.guidelines.map((g: string, i: number) => `  ${i + 1}. ${g}`).join("\n\n")}

═══════════════════════════════════════════════════════════════════════
17. DECISION TREE PATH (AI EXPLAINABILITY)
═══════════════════════════════════════════════════════════════════════

${r.decisionPath.map((p: string, i: number) => `  ${i + 1}. ${p}`).join("\n")}

═══════════════════════════════════════════════════════════════════════
18. CHED (COMMISSION ON HIGHER EDUCATION) ALIGNMENT
═══════════════════════════════════════════════════════════════════════

  Governing CMO:          ${r.ched.cmo}
  CMO Title:              ${r.ched.cmoTitle}
  PQF Level:              ${r.ched.pqfLevel}
  Duration:               ${r.ched.duration}
  CHED-Aligned Tracks:    ${r.ched.alignedTracks.join(", ")}
  Related SHS Subjects:   ${r.ched.relatedSubjects.join(", ")}
  Professional License:   ${r.ched.professionalLicense || "No government licensure"}
  CHED COE/COD Field:     ${r.ched.coeField || "N/A"}

  Track Alignment:        ${r.ched.trackAlignment.status} (${r.ched.trackAlignment.score}%)
  Overall Compliance:     ${r.ched.overallCompliance}% — ${r.ched.complianceStatus}

  CHED-Related Subject Compliance (benchmark >= 80):
${r.ched.subjectCompliance.map((s: any) => `    ${s.subject.padEnd(25)} | ${s.grade > 0 ? "Grade: " + String(s.grade).padEnd(6) : "Not taken".padEnd(13)} | ${s.met ? "MET" : "NOT MET"}`).join("\n")}

  Summary:
    ${r.ched.summary}

  CHED Program-Specific Guidelines:
${r.ched.programGuidelines.map((g: string, i: number) => `    ${i + 1}. ${g}`).join("\n")}

  General CHED Requirements (All Programs):
${r.ched.generalGuidelines.map((g: string, i: number) => `    ${i + 1}. ${g}`).join("\n")}

═══════════════════════════════════════════════════════════════════════

PathOptima Decision Support System
Powered by Decision Tree Machine Learning (CART - Gini Impurity)
Algorithm: Classification and Regression Trees
Training Data: 600+ Historical Student Records
CHED Alignment: Based on CHED Memorandum Orders (CMOs) & PQF (CMO No. 23, s. 2016)

This report was generated by PathOptima, an AI-powered decision support
system that uses a Decision Tree Classifier to analyze Senior High School
academic performance and track alignment to recommend optimal college
programs, with CHED compliance assessment based on Philippine Commission
on Higher Education policies. For questions, consult your guidance counselor.
`;
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pathoptima-comprehensive-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Comprehensive report downloaded" });
  }

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="space-y-6">
      {/* Input form */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass border-white/30 card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" /> Generate Recommendation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>SHS Track</Label>
                  <Select value={form.track} onValueChange={(v) => setForm({ ...form, track: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STEM">STEM</SelectItem>
                      <SelectItem value="ABM">ABM</SelectItem>
                      <SelectItem value="HUMSS">HUMSS</SelectItem>
                      <SelectItem value="TVL">TVL</SelectItem>
                      <SelectItem value="GAS">GAS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {SUBJECTS.slice(0, 3).map((s) => (
                  <div key={s.key} className="space-y-2">
                    <Label>{s.label}</Label>
                    <Input type="number" step="0.01" min="60" max="100" placeholder="85-100" value={form[s.key]} onChange={(e) => setForm({ ...form, [s.key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {SUBJECTS.slice(3).map((s) => (
                  <div key={s.key} className="space-y-2">
                    <Label>{s.label}</Label>
                    <Input type="number" step="0.01" min="60" max="100" placeholder="85-100" value={form[s.key]} onChange={(e) => setForm({ ...form, [s.key]: e.target.value })} />
                  </div>
                ))}
                {/* Auto-calculated GWA display */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-1">
                    <Calculator className="w-3 h-3 text-purple-500" /> GWA (Auto)
                  </Label>
                  <div className={`relative rounded-md border px-3 h-9 flex items-center font-semibold transition-all ${
                    computedGWA !== null
                      ? "border-purple-300/60 bg-purple-50/60 dark:bg-purple-950/30 gradient-text text-base"
                      : "border-dashed border-muted-foreground/30 text-muted-foreground/50 text-sm"
                  }`}>
                    {computedGWA !== null ? computedGWA.toFixed(2) : "—"}
                  </div>
                  <p className="text-[10px] text-muted-foreground">Average of all 6 subjects</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs text-muted-foreground bg-purple-50/40 dark:bg-purple-950/20 rounded-lg p-3 border border-purple-200/30">
                <Calculator className="w-3.5 h-3.5 mt-0.5 shrink-0 text-purple-500" />
                <span>GWA is automatically calculated as the average of your 6 subject grades (English, Math, Science, Filipino, ICT, Specialized). Just enter your grades and the GWA updates instantly.</span>
              </div>
              <Button type="submit" disabled={generating} className="gradient-primary text-white hover:opacity-90">
                {generating ? (
                  <span className="flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin" /> Analyzing with Decision Tree...</span>
                ) : (
                  <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> Generate Recommendation</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Generating animation */}
      <AnimatePresence>
        {generating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card className="glass border-purple-300/40 card-shadow">
              <CardContent className="p-8 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center glow-purple">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute inset-0 rounded-full border-4 border-purple-300/40 border-t-purple-600 animate-spin" />
                  </div>
                  <div>
                    <p className="font-medium">Running Decision Tree analysis...</p>
                    <p className="text-sm text-muted-foreground">Traversing tree nodes and computing confidence scores</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {recommendation && !generating && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Top recommendation hero */}
            <Card className="glass-strong border-purple-300/50 card-shadow-lg overflow-hidden relative">
              <div className="absolute inset-0 gradient-bg opacity-30" />
              <CardContent className="p-6 sm:p-8 relative z-10">
                <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <Badge className="gradient-primary text-white">
                        <Target className="w-3 h-3 mr-1" /> Top Recommendation
                      </Badge>
                      <Badge variant="secondary" className="glass">{recommendation.matchingTrack} Track</Badge>
                      <Badge variant="secondary" className={`glass ${
                        recommendation.demandLevel === "Very High" ? "border-emerald-400 text-emerald-600" :
                        recommendation.demandLevel === "High" ? "border-blue-400 text-blue-600" :
                        recommendation.demandLevel === "Moderate" ? "border-amber-400 text-amber-600" :
                        "border-gray-400 text-gray-600"
                      }`}>
                        <Rocket className="w-3 h-3 mr-1" /> {recommendation.demandLevel} Demand
                      </Badge>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold mb-2">{recommendation.program}</h2>
                    <p className="text-sm text-muted-foreground max-w-2xl mb-3">{recommendation.fullDescription}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-purple-500" /> {recommendation.duration}</span>
                      <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-purple-500" /> {recommendation.industries.length} Industries</span>
                      <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-purple-500" /> {recommendation.careers.length} Career Paths</span>
                    </div>
                  </div>
                  <div className="text-center shrink-0">
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(139,92,246,0.15)" strokeWidth="10" />
                        <motion.circle
                          cx="60" cy="60" r="50" fill="none" stroke="url(#grad)" strokeWidth="10" strokeLinecap="round"
                          strokeDasharray={`${(recommendation.confidence / 100) * 314} 314`}
                          initial={{ strokeDasharray: "0 314" }}
                          animate={{ strokeDasharray: `${(recommendation.confidence / 100) * 314} 314` }}
                          transition={{ duration: 1.2, ease: "easeOut" }}
                        />
                        <defs>
                          <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#3b82f6" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="text-3xl font-bold gradient-text">{recommendation.confidence}%</div>
                        <div className="text-xs text-muted-foreground">Confidence</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Button onClick={downloadReport} variant="outline" className="glass border-purple-300/40">
                    <Download className="w-4 h-4 mr-2" /> Download Full Report
                  </Button>
                  <Button onClick={() => navigate("student-history")} variant="outline" className="glass border-purple-300/40">
                    <Save className="w-4 h-4 mr-2" /> View History
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="glass border-white/30 card-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-purple-500" />
                    <span className="text-xs text-muted-foreground">Duration</span>
                  </div>
                  <div className="text-sm font-semibold">{recommendation.duration}</div>
                </CardContent>
              </Card>
              <Card className="glass border-white/30 card-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingIcon className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs text-muted-foreground">Demand</span>
                  </div>
                  <div className="text-sm font-semibold">{recommendation.demandLevel}</div>
                </CardContent>
              </Card>
              <Card className="glass border-white/30 card-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-blue-500" />
                    <span className="text-xs text-muted-foreground">Entry Salary</span>
                  </div>
                  <div className="text-xs font-semibold leading-tight">{recommendation.salaryRange.entry}</div>
                </CardContent>
              </Card>
              <Card className="glass border-white/30 card-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="w-4 h-4 text-amber-500" />
                    <span className="text-xs text-muted-foreground">Best For</span>
                  </div>
                  <div className="text-sm font-semibold">{recommendation.bestForTracks.join(", ")}</div>
                </CardContent>
              </Card>
            </div>

            {/* Top 5 programs */}
            <Card className="glass border-white/30 card-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-500" /> Top 5 Recommended Programs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recommendation.topPrograms.map((p: any, i: number) => (
                  <motion.div
                    key={p.program}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white ${i === 0 ? "gradient-primary" : "bg-muted-foreground/30"}`}>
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
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" /> Why This Recommendation?
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed">{recommendation.explanation}</p>
                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1 mb-2 text-emerald-600">
                      <Award className="w-4 h-4" /> Strengths
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {recommendation.strengths.map((s: string) => (
                        <Badge key={s} variant="secondary" className="bg-emerald-100/60 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {recommendation.weaknesses.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold flex items-center gap-1 mb-2 text-amber-600">
                        <AlertTriangle className="w-4 h-4" /> Areas for Improvement
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {recommendation.weaknesses.map((s: string) => (
                          <Badge key={s} variant="secondary" className="bg-amber-100/60 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Subject Match Analysis */}
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Compass className="w-4 h-4 text-purple-500" /> Subject Match Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2.5">
                    {recommendation.matchAnalysis.map((m: any, i: number) => (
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
                                  m.level === "Excellent" ? "bg-emerald-500" :
                                  m.level === "Good" ? "bg-blue-500" :
                                  m.level === "Average" ? "bg-amber-500" :
                                  "bg-rose-500"
                                }`}
                                style={{ width: `${m.grade}%` }}
                              />
                            </div>
                            <Badge variant="outline" className={`text-xs shrink-0 ${
                              m.relevance === "Critical" ? "border-purple-400 text-purple-600" :
                              m.relevance === "High" ? "border-blue-400 text-blue-600" :
                              "border-gray-400 text-gray-500"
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
            <Card className="glass border-white/30 card-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Map className="w-4 h-4 text-purple-500" /> Career Path Roadmap
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {recommendation.careerPath.map((stage: any, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="flex gap-4 pb-6 last:pb-0 relative"
                    >
                      {i < recommendation.careerPath.length - 1 && (
                        <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gradient-to-b from-purple-400 to-transparent" />
                      )}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${
                        stage.level === "Executive" ? "bg-gradient-to-br from-amber-400 to-orange-500" :
                        stage.level === "Senior" ? "bg-gradient-to-br from-purple-500 to-pink-500" :
                        stage.level === "Mid" ? "bg-gradient-to-br from-blue-500 to-indigo-500" :
                        "bg-gradient-to-br from-emerald-500 to-teal-500"
                      }`}>
                        <span className="text-white text-xs font-bold">{i + 1}</span>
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
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-500" /> Salary Expectations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[
                      { label: "Entry Level", value: recommendation.salaryRange.entry, color: "from-emerald-500 to-teal-500", width: "33%" },
                      { label: "Mid Career", value: recommendation.salaryRange.mid, color: "from-blue-500 to-indigo-500", width: "66%" },
                      { label: "Senior/Executive", value: recommendation.salaryRange.senior, color: "from-purple-500 to-pink-500", width: "100%" },
                    ].map((s) => (
                      <div key={s.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">{s.label}</span>
                          <span className="font-semibold text-xs">{s.value}</span>
                        </div>
                        <div className="h-2 bg-muted/40 rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${s.color}`} style={{ width: s.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <LineChart className="w-4 h-4 text-purple-500" /> Industry Outlook
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed mb-4">{recommendation.outlook}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recommendation.industries.map((ind: string) => (
                      <Badge key={ind} variant="secondary" className="text-xs glass border-purple-300/30">
                        <Building2 className="w-3 h-3 mr-1" /> {ind}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Core Skills + Skills to Develop */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-500" /> Core Skills You&apos;ll Learn
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {recommendation.coreSkills.map((s: string) => (
                      <Badge key={s} variant="secondary" className="bg-purple-100/60 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> {s}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-amber-500" /> Skills to Develop
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {recommendation.skillsToDevelop.map((s: string) => (
                      <Badge key={s} variant="secondary" className="bg-amber-100/60 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 text-xs">
                        <Lightbulb className="w-3 h-3 mr-1" /> {s}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Curriculum + Prerequisites */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-purple-500" /> Curriculum Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1.5 max-h-72 overflow-y-auto">
                    {recommendation.curriculum.map((c: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg hover:bg-purple-50/40 dark:hover:bg-purple-950/10">
                        <div className="w-6 h-6 rounded gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">{i + 1}</div>
                        <span className="pt-0.5">{c}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-purple-500" /> Prerequisites & Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recommendation.prerequisites.map((p: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Certifications + Further Study */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-500" /> Recommended Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recommendation.certifications.map((c: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm p-2 rounded-lg glass border-white/20">
                        <Award className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass border-white/30 card-shadow">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-purple-500" /> Further Study Options
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recommendation.furtherStudy.map((f: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm p-2 rounded-lg glass border-white/20">
                        <ArrowRight className="w-4 h-4 text-purple-500 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Actionable Guidelines */}
            <Card className="glass border-white/30 card-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-purple-500" /> Actionable Guidelines for Success
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {recommendation.guidelines.map((g: string, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-start gap-3 p-3 rounded-lg glass border-white/20"
                    >
                      <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-sm leading-relaxed pt-0.5">{g}</span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Suitable Careers */}
            <Card className="glass border-white/30 card-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-purple-500" /> Suitable Career Paths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {recommendation.careers.map((c: string, i: number) => (
                    <motion.div
                      key={c}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-2 p-3 rounded-lg glass border-white/20"
                    >
                      <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                        <Briefcase className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium">{c}</span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Decision path */}
            <Card className="glass border-white/30 card-shadow">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-purple-500" /> Decision Tree Path (AI Explainability)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {recommendation.decisionPath.map((p: string, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-2 text-xs"
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${p.startsWith("Leaf") ? "gradient-primary text-white" : "bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300"}`}>
                        {p.startsWith("Leaf") ? <CheckCircle2 className="w-3 h-3" /> : i + 1}
                      </div>
                      <div className="font-mono pt-0.5 leading-relaxed">{p}</div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* CHED Compliance & Alignment */}
            {recommendation.ched && (
              <Card className="glass border-white/30 card-shadow border-l-4 border-l-[#95271D]">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#95271D]" /> CHED Compliance &amp; Alignment
                    <Badge
                      variant="secondary"
                      className={
                        recommendation.ched.complianceStatus === "Fully Compliant"
                          ? "bg-emerald-100/70 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs"
                          : recommendation.ched.complianceStatus === "Partially Compliant"
                          ? "bg-amber-100/70 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 text-xs"
                          : "bg-red-100/70 text-red-700 dark:bg-red-950/40 dark:text-red-300 text-xs"
                      }
                    >
                      {recommendation.ched.complianceStatus} · {recommendation.ched.overallCompliance}%
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* CMO reference */}
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-[#95271D]/5 border border-[#95271D]/15">
                    <FileCheck className="w-4 h-4 text-[#95271D] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <div className="font-semibold text-foreground">{recommendation.ched.cmo}</div>
                      <div className="text-xs text-muted-foreground leading-relaxed">{recommendation.ched.cmoTitle}</div>
                    </div>
                  </div>

                  {/* Quick facts grid */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg glass border-white/20">
                      <div className="text-xs text-muted-foreground flex items-center gap-1"><Layers className="w-3 h-3" /> PQF Level</div>
                      <div className="text-sm font-semibold mt-0.5">Level {recommendation.ched.pqfLevel}</div>
                    </div>
                    <div className="p-3 rounded-lg glass border-white/20">
                      <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> Duration</div>
                      <div className="text-sm font-semibold mt-0.5">{recommendation.ched.duration}</div>
                    </div>
                    <div className="p-3 rounded-lg glass border-white/20">
                      <div className="text-xs text-muted-foreground flex items-center gap-1"><Map className="w-3 h-3" /> Aligned Tracks</div>
                      <div className="text-sm font-semibold mt-0.5">{recommendation.ched.alignedTracks.join(", ")}</div>
                    </div>
                    <div className="p-3 rounded-lg glass border-white/20">
                      <div className="text-xs text-muted-foreground flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> License</div>
                      <div className="text-sm font-semibold mt-0.5">{recommendation.ched.professionalLicense || "No government licensure"}</div>
                    </div>
                  </div>

                  {/* Track alignment */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-[#95271D]" /> Track Alignment (CHED)
                      </span>
                      <Badge
                        variant="secondary"
                        className={
                          recommendation.ched.trackAlignment.status === "Aligned"
                            ? "bg-emerald-100/70 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs"
                            : recommendation.ched.trackAlignment.status === "Adjacent"
                            ? "bg-amber-100/70 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 text-xs"
                            : "bg-red-100/70 text-red-700 dark:bg-red-950/40 dark:text-red-300 text-xs"
                        }
                      >
                        {recommendation.ched.trackAlignment.status} · {recommendation.ched.trackAlignment.score}%
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full gradient-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${recommendation.ched.trackAlignment.score}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  {/* Subject compliance */}
                  <div>
                    <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#95271D]" /> CHED-Related Subject Compliance
                      <span className="text-xs text-muted-foreground font-normal">(benchmark ≥ 80)</span>
                    </div>
                    <div className="space-y-1.5">
                      {recommendation.ched.subjectCompliance.map((s: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg glass border-white/20 text-sm">
                          <span className="font-medium">{s.subject}</span>
                          <span className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{s.grade > 0 ? `Grade: ${s.grade}` : "Not taken"}</span>
                            {s.met ? (
                              <Badge variant="secondary" className="bg-emerald-100/70 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Met
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="bg-red-100/70 text-red-700 dark:bg-red-950/40 dark:text-red-300 text-xs">
                                <XCircle className="w-3 h-3 mr-1" /> Not Met
                              </Badge>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-[#FFE5BF]/40 border border-[#95271D]/15 text-sm">
                    <Info className="w-4 h-4 text-[#95271D] shrink-0 mt-0.5" />
                    <span className="text-muted-foreground leading-relaxed">{recommendation.ched.summary}</span>
                  </div>

                  {/* CHED program-specific guidelines */}
                  <div>
                    <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <ScrollText className="w-4 h-4 text-[#95271D]" /> CHED Program-Specific Guidelines
                    </div>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {recommendation.ched.programGuidelines.map((g: string, i: number) => (
                        <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg glass border-white/20">
                          <div className="w-5 h-5 rounded gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">{i + 1}</div>
                          <span className="pt-0.5 leading-relaxed">{g}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CHED general guidelines */}
                  <div>
                    <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-[#95271D]" /> General CHED Requirements (All Programs)
                    </div>
                    <div className="space-y-1.5">
                      {recommendation.ched.generalGuidelines.map((g: string, i: number) => (
                        <div key={i} className="flex items-start gap-2 text-sm p-2 rounded-lg glass border-white/20">
                          <CheckCircle2 className="w-4 h-4 text-[#95271D] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{g}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {recommendation.ched.coeField && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-[#95271D]/5 border border-[#95271D]/15 text-xs text-muted-foreground">
                      <Award className="w-4 h-4 text-[#95271D] shrink-0 mt-0.5" />
                      <span>CHED recognizes Centers of Excellence (COE) / Centers of Development (COD) in <span className="font-medium text-foreground">{recommendation.ched.coeField}</span>. Enrolling in a COE/COD institution ensures curriculum quality aligned with CHED standards.</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!recommendation && !generating && (
        <Card className="glass border-white/30 card-shadow">
          <CardContent className="p-10 text-center">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 glow-purple">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Ready to find your path?</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Fill in your academic information above and click Generate Recommendation. Our Decision Tree model will analyze your data and provide personalized college program recommendations with confidence scores.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
