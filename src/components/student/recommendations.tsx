"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw, Compass, Heart, UserCheck, Download, Save, ScrollText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";
import { RecommendationResultView } from "@/components/student/recommendation-result-view";
import { InterestProfileWizard } from "@/components/student/interest-profile-wizard";
import type { InterestProfile } from "@lib/ml/student-profile";

const SUBJECTS = [
  { key: "english", label: "English", icon: "EN" },
  { key: "math", label: "Mathematics", icon: "MA" },
  { key: "science", label: "Science", icon: "SC" },
  { key: "filipino", label: "Filipino", icon: "FI" },
  { key: "ict", label: "ICT", icon: "IC" },
  { key: "specializedSubjects", label: "Specialized", icon: "SP" },
] as const;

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
  // Interest profile state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [profile, setProfile] = useState<InterestProfile | null>(null);
  // When true, the next generation should auto-start after the wizard completes
  const [pendingGenerate, setPendingGenerate] = useState(false);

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
        const [meRes, profileRes] = await Promise.all([
          apiFetch("/api/auth/me"),
          apiFetch("/api/student/interest-profile"),
        ]);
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
        // Load interest profile
        if (profileRes?.hasProfile && profileRes.profile) {
          setHasProfile(true);
          setProfile(profileRes.profile);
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
    // If the student hasn't completed their interest profile yet, prompt
    // them to do so before generating — this ensures the recommendation
    // blends academic readiness WITH interest & aptitude fit.
    if (!hasProfile) {
      setPendingGenerate(true);
      setWizardOpen(true);
      toast({
        title: "Complete your interest profile first",
        description: "A quick 4-step evaluation will make your recommendation more accurate.",
      });
      return;
    }
    await doGenerate();
  }

  /** The actual generation call — separated so it can be triggered after
   *  the wizard completes. */
  async function doGenerate() {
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
      const fitInfo = res.recommendation.profileFit
        ? ` · Fit ${res.recommendation.profileFit.overallScore}%`
        : "";
      toast({ title: "Recommendation generated!", description: `${res.recommendation.program} (${res.recommendation.confidence}%${fitInfo})` });
    } catch (err: any) {
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    } finally { setGenerating(false); }
  }

  /** Called when the wizard successfully saves the profile. */
  function handleProfileComplete(savedProfile: InterestProfile) {
    setHasProfile(true);
    setProfile(savedProfile);
    // If the user had clicked "Generate" which triggered the wizard,
    // auto-start generation now that the profile is saved.
    if (pendingGenerate) {
      setPendingGenerate(false);
      doGenerate();
    }
  }

  /** Open the wizard to retake/update the profile. */
  function handleUpdateProfile() {
    setWizardOpen(true);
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
 3. HOW THIS RECOMMENDATION WAS FORMED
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
Training Data: 600 verified historical SHS graduate records
Validation: 10-fold cross-validation, 92% mean accuracy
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-[28rem] rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Page header */}
      <header>
        <span className="eyebrow">Guidance</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Recommendations
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          Generate a track-aligned college program recommendation. Our methodology blends your SHS subject grades, the CHED 5-stage framework (OBE, PQF, GEC, track-strand mapping, and CMO compliance), and your interest profile into one auditable result.
        </p>
        <div className="hairline mt-4" />
      </header>

      {/* Intake worksheet */}
      <section aria-label="Academic intake worksheet">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center gap-2.5">
            <span className="icon-tile h-8 w-8 rounded-md shrink-0">
              <ScrollText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-foreground leading-tight">Academic Intake Worksheet</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Confirm your SHS track and subject grades, then request a recommendation.</p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="p-5 space-y-6">
            {/* SHS Track + Computed GWA row */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="track" className="text-xs font-medium text-foreground">SHS Track</Label>
                <Select value={form.track} onValueChange={(v) => setForm({ ...form, track: v })}>
                  <SelectTrigger id="track"><SelectValue placeholder="Select track" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STEM">STEM — Science, Technology, Engineering, Mathematics</SelectItem>
                    <SelectItem value="ABM">ABM — Accountancy, Business, Management</SelectItem>
                    <SelectItem value="HUMSS">HUMSS — Humanities and Social Sciences</SelectItem>
                    <SelectItem value="TVL">TVL — Technical-Vocational Livelihood</SelectItem>
                    <SelectItem value="GAS">GAS — General Academic Strand</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-foreground block">Computed GWA</span>
                <div className="flex items-center justify-between rounded-md border border-border bg-secondary/40 px-4 h-9">
                  <span className="text-[0.625rem] text-muted-foreground uppercase tracking-wide">Average of 6 subjects</span>
                  <span className="stat-value text-base leading-none">
                    {computedGWA !== null ? computedGWA.toFixed(2) : <span className="text-muted-foreground/50">—</span>}
                  </span>
                </div>
              </div>
            </div>

            {/* Subject grades grid */}
            <div>
              <span className="eyebrow text-[0.625rem] block mb-3">Subject Grades (60–100)</span>
              <div className="grid sm:grid-cols-2 gap-3">
                {SUBJECTS.map((s) => (
                  <div key={s.key} className="flex items-center gap-3 border border-border rounded-md bg-card px-3 py-2.5">
                    <span className="icon-tile icon-tile-neutral h-9 w-9 rounded-md text-[0.625rem] font-semibold shrink-0">
                      {s.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <Label htmlFor={s.key} className="text-xs font-medium text-foreground block cursor-pointer">{s.label}</Label>
                      <p className="text-[0.625rem] text-muted-foreground">Grade</p>
                    </div>
                    <Input
                      id={s.key}
                      type="number"
                      step="0.01"
                      min="60"
                      max="100"
                      placeholder="85–100"
                      value={form[s.key]}
                      onChange={(e) => setForm({ ...form, [s.key]: e.target.value })}
                      className="w-24 text-right"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Interest Profile status banner */}
            <div className={`rounded-lg border p-4 flex items-start gap-3 ${
              hasProfile ? "border-success/30 bg-success/5" : "border-primary/25 bg-primary/5"
            }`}>
              <span className={`icon-tile h-9 w-9 rounded-md shrink-0 ${hasProfile ? "icon-tile-success" : ""}`}>
                {hasProfile ? <UserCheck className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-display text-sm font-semibold text-foreground">
                    {hasProfile ? "Interest & Aptitude Profile Complete" : "Complete Your Interest Profile"}
                  </p>
                  {hasProfile && profile?.completedAt && (
                    <Badge variant="outline" className="text-[0.625rem] font-normal status-neutral">
                      Updated {new Date(profile.completedAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {hasProfile
                    ? "Your RIASEC interests, career goals, strengths, and work values will be blended with your academic grades for a more personalized recommendation."
                    : "A quick 4-step evaluation (RIASEC interests, career goals, strengths, work values) makes your recommendation more accurate and personalized."}
                </p>
              </div>
              <Button
                type="button"
                variant={hasProfile ? "outline" : "default"}
                size="sm"
                onClick={handleUpdateProfile}
                className={
                  hasProfile
                    ? "border-border bg-card hover:bg-secondary shrink-0"
                    : "bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
                }
              >
                {hasProfile ? (
                  <span className="flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" /> Update</span>
                ) : (
                  <span className="flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" /> Start Evaluation</span>
                )}
              </Button>
            </div>

            {/* Submit */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-4 border-t border-border">
              <Button type="submit" disabled={generating} className="bg-primary text-primary-foreground hover:bg-primary/90">
                {generating ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" /> Analyzing…</span>
                ) : (
                  <span className="flex items-center gap-2"><Compass className="w-4 h-4" /> Get Program Recommendation</span>
                )}
              </Button>
              <p className="text-xs text-muted-foreground sm:self-center">
                Blends academic grades (60%), CHED framework alignment (40%), and your interest profile.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* Generating animation */}
      <AnimatePresence>
        {generating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-14 h-14">
                  <div className="absolute inset-0 rounded-full border-4 border-border border-t-primary animate-spin" />
                  <Compass className="absolute inset-0 m-auto w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-display font-semibold text-foreground">Running guidance analysis…</p>
                  <p className="text-sm text-muted-foreground mt-1">Traversing the decision tree and computing confidence scores.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {recommendation && !generating && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <RecommendationResultView
              recommendation={recommendation}
              actions={
                <>
                  <Button onClick={downloadReport} variant="outline" className="border-border bg-card hover:bg-secondary">
                    <Download className="w-4 h-4 mr-2" /> Download Full Report
                  </Button>
                  <Button onClick={() => navigate("student-history")} variant="outline" className="border-border bg-card hover:bg-secondary">
                    <Save className="w-4 h-4 mr-2" /> View History
                  </Button>
                </>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!recommendation && !generating && (
        <div className="bg-card border border-border rounded-lg p-10 text-center">
          <span className="icon-tile h-12 w-12 rounded-md mx-auto mb-4">
            <ScrollText className="h-6 w-6" />
          </span>
          <h3 className="font-display text-lg font-semibold text-foreground mb-2">Ready to find your path?</h3>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Confirm your SHS track and subject grades above, complete the 4-step interest evaluation, and request your recommendation. The result blends your <span className="font-medium text-foreground">academic record</span>, <span className="font-medium text-foreground">CHED framework alignment</span>, and <span className="font-medium text-foreground">interest profile</span> for a personalized college program match.
          </p>
        </div>
      )}

      {/* Interest Profile Evaluation Wizard */}
      <InterestProfileWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        onComplete={handleProfileComplete}
      />
    </motion.div>
  );
}
