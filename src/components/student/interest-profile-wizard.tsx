"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Heart, Target, Wrench, Scale, Check, ChevronRight,
  ChevronLeft, Sparkles, Compass, RefreshCw, X, Info,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";
import {
  RIASEC_QUESTIONS, RIASEC_SCALE, RIASEC_META,
  CAREER_GOAL_QUESTIONS, CAREER_CLUSTERS,
  STRENGTH_DIMENSIONS, WORK_VALUES,
  createEmptyProfile, serializeProfile,
  type InterestProfile, type RiasecDimension,
  type StrengthDimension, type WorkValueId, type CareerClusterId,
} from "@/lib/ml/student-profile";

// ---------------------------------------------------------------------------
// Step metadata
// ---------------------------------------------------------------------------
const STEPS = [
  {
    id: "riasec",
    title: "Interest Inventory",
    subtitle: "Holland RIASEC Model — the same framework used by DepEd's NCAE",
    icon: Heart,
    color: "#95271D",
  },
  {
    id: "goals",
    title: "Career Goals",
    subtitle: "What kind of work and impact do you aspire to?",
    icon: Target,
    color: "#C44521",
  },
  {
    id: "strengths",
    title: "Strengths Assessment",
    subtitle: "Rate yourself honestly — there are no wrong answers",
    icon: Wrench,
    color: "#E89B3C",
  },
  {
    id: "values",
    title: "Work Values",
    subtitle: "What matters most to you in a future career?",
    icon: Scale,
    color: "#6B4A2B",
  },
] as const;

// ---------------------------------------------------------------------------
// Main wizard component
// ---------------------------------------------------------------------------
export function InterestProfileWizard({
  open, onOpenChange, onComplete, requireComplete = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the saved profile after the wizard completes. */
  onComplete: (profile: InterestProfile) => void;
  /** When true, the user must finish all steps before they can close. */
  requireComplete?: boolean;
}) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<InterestProfile>(() => createEmptyProfile());

  const reset = useCallback(() => {
    setStep(0);
    setProfile(createEmptyProfile());
  }, []);

  // --- Step validation ---
  const stepValid = useMemo(() => {
    switch (STEPS[step].id) {
      case "riasec":
        return RIASEC_QUESTIONS.every(
          (q) => typeof profile.riasec[q.dimension] === "number"
        );
      case "goals":
        return CAREER_GOAL_QUESTIONS.every((q) =>
          profile.careerGoals.includes(q.options[0].id) ||
          q.options.some((opt) => profile.careerGoals.includes(opt.id))
        ) && profile.careerGoals.length >= 3;
      case "strengths":
        return STRENGTH_DIMENSIONS.every(
          (s) => typeof profile.strengths[s.id] === "number" && profile.strengths[s.id] >= 1
        );
      case "values":
        return profile.workValues.length === 3;
      default:
        return false;
    }
  }, [step, profile]);

  // RIASEC: all answered (any non-50 value means the user interacted)
  // Actually, 50 is "Neutral" which is valid. Let's just check all exist.
  const riasecAnswered = useMemo(() => {
    return RIASEC_QUESTIONS.every(
      (q) => typeof profile.riasec[q.dimension] === "number"
    );
  }, [profile.riasec]);

  // For career goals, we need at least 3 distinct selections across the 3 questions.
  // Each question contributes one cluster, so we need exactly 3 unique clusters.
  const goalsAnswered = useMemo(() => {
    return profile.careerGoals.length >= 3;
  }, [profile.careerGoals]);

  const strengthsAnswered = useMemo(() => {
    return STRENGTH_DIMENSIONS.every(
      (s) => typeof profile.strengths[s.id] === "number"
    );
  }, [profile.strengths]);

  const valuesAnswered = useMemo(() => {
    return profile.workValues.length === 3;
  }, [profile.workValues]);

  const canProceed = useMemo(() => {
    switch (STEPS[step].id) {
      case "riasec": return riasecAnswered;
      case "goals": return goalsAnswered;
      case "strengths": return strengthsAnswered;
      case "values": return valuesAnswered;
      default: return false;
    }
  }, [step, riasecAnswered, goalsAnswered, strengthsAnswered, valuesAnswered]);

  // --- Navigation ---
  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  // --- Completion ---
  async function handleComplete() {
    setSaving(true);
    const finalProfile: InterestProfile = {
      ...profile,
      completedAt: new Date().toISOString(),
    };
    try {
      await apiFetch("/api/student/interest-profile", {
        method: "POST",
        body: serializeProfile(finalProfile),
      });
      toast({
        title: "Profile saved!",
        description: "Your interest & aptitude profile is ready to use.",
      });
      onComplete(finalProfile);
      onOpenChange(false);
      reset();
    } catch (err: any) {
      toast({
        title: "Failed to save profile",
        description: err.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;
  const CurrentIcon = STEPS[step].icon;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && saving) return; // prevent close while saving
        onOpenChange(v);
        if (!v) setTimeout(reset, 300);
      }}
    >
      <DialogContent className="sm:max-w-3xl w-[95vw] max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden">
        {/* Header with progress */}
        <div className="px-6 pt-6 pb-4 border-b border-border bg-gradient-to-br from-secondary/50 to-background">
          <DialogHeader className="space-y-0 p-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                  style={{ backgroundColor: STEPS[step].color }}
                >
                  <CurrentIcon className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg flex items-center gap-2">
                    {STEPS[step].title}
                    <Badge variant="outline" className="text-xs font-normal">
                      Step {step + 1} of {STEPS.length}
                    </Badge>
                  </DialogTitle>
                  <DialogDescription className="text-sm">
                    {STEPS[step].subtitle}
                  </DialogDescription>
                </div>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-secondary transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </DialogHeader>
          {/* Progress bar + step dots */}
          <div className="mt-4 space-y-2">
            <Progress value={progress} className="h-1.5" />
            <div className="flex justify-between">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const done = i < step;
                const current = i === step;
                return (
                  <div
                    key={s.id}
                    className={cn(
                      "flex items-center gap-1.5 text-xs transition-colors",
                      current ? "text-foreground font-medium" : done ? "text-emerald-600" : "text-muted-foreground/50"
                    )}
                  >
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center border transition-all",
                        done ? "bg-emerald-600 border-emerald-600 text-white" :
                        current ? "border-foreground bg-foreground/5" :
                        "border-muted-foreground/30"
                      )}
                    >
                      {done ? <Check className="w-3 h-3" /> : <Icon className="w-2.5 h-2.5" />}
                    </div>
                    <span className="hidden sm:inline">{s.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step content — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <RiasecStep
                  profile={profile}
                  onChange={(dim, val) =>
                    setProfile((p) => ({ ...p, riasec: { ...p.riasec, [dim]: val } }))
                  }
                />
              )}
              {step === 1 && (
                <CareerGoalsStep
                  profile={profile}
                  onChange={(clusters) =>
                    setProfile((p) => ({ ...p, careerGoals: clusters }))
                  }
                />
              )}
              {step === 2 && (
                <StrengthsStep
                  profile={profile}
                  onChange={(dim, val) =>
                    setProfile((p) => ({ ...p, strengths: { ...p.strengths, [dim]: val } }))
                  }
                />
              )}
              {step === 3 && (
                <WorkValuesStep
                  profile={profile}
                  onChange={(vals) =>
                    setProfile((p) => ({ ...p, workValues: vals }))
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer with nav buttons */}
        <div className="px-6 py-4 border-t border-border bg-secondary/30 flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            {canProceed
              ? step === STEPS.length - 1
                ? "Ready to complete — your profile will be saved"
                : "Looks good — continue to the next step"
              : "Complete this step to continue"}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button variant="outline" onClick={back} disabled={saving}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
            )}
            <Button
              onClick={next}
              disabled={!canProceed || saving}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Saving...
                </span>
              ) : step === STEPS.length - 1 ? (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Complete & Save
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Next <ChevronRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Step 1: RIASEC Interest Inventory
// ---------------------------------------------------------------------------
function RiasecStep({
  profile, onChange,
}: {
  profile: InterestProfile;
  onChange: (dim: RiasecDimension, value: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3">
        <Brain className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          For each statement below, select how much you agree. Your answers
          build your <strong className="text-foreground">Holland Code</strong> —
          the same interest model used by DepEd's National Career Assessment
          Examination (NCAE).
        </div>
      </div>
      {RIASEC_QUESTIONS.map((q, idx) => {
        const meta = RIASEC_META[q.dimension];
        const value = profile.riasec[q.dimension];
        return (
          <div
            key={q.id}
            className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start gap-3 mb-3">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ backgroundColor: meta.color }}
              >
                {q.dimension}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium leading-snug">{q.text}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {meta.name} — {meta.full}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {RIASEC_SCALE.map((opt) => {
                const selected = value === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange(q.dimension, opt.value)}
                    className={cn(
                      "px-2 py-2.5 rounded-lg border text-xs font-medium transition-all text-center",
                      selected
                        ? "bg-primary text-primary-foreground border-primary shadow-sm scale-[1.02]"
                        : "bg-card border-border hover:border-primary/40 hover:bg-secondary/50"
                    )}
                  >
                    {opt.label.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 2: Career Goals
// ---------------------------------------------------------------------------
function CareerGoalsStep({
  profile, onChange,
}: {
  profile: InterestProfile;
  onChange: (clusters: CareerClusterId[]) => void;
}) {
  // Track which cluster the student picked for each question
  const selections: Record<string, CareerClusterId | null> = {};
  // Reconstruct: for each question, find which option's cluster is in careerGoals
  // (Simple approach: track selections explicitly via a separate state-like structure)
  // Since careerGoals is a flat list, we track per-question selections locally.
  // We use a derived approach: each question's answer is the first matching cluster.
  for (const q of CAREER_GOAL_QUESTIONS) {
    const found = q.options.find((opt) => profile.careerGoals.includes(opt.id));
    selections[q.id] = found ? found.id : null;
  }

  function handleSelect(questionId: string, cluster: CareerClusterId) {
    // Build a map of questionId -> selection
    const updated: Record<string, CareerClusterId> = {};
    for (const q of CAREER_GOAL_QUESTIONS) {
      if (q.id === questionId) {
        updated[q.id] = cluster;
      } else {
        const found = q.options.find((opt) => profile.careerGoals.includes(opt.id));
        if (found) updated[q.id] = found.id;
      }
    }
    onChange(Object.values(updated));
  }

  return (
    <div className="space-y-5">
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3">
        <Target className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          These scenarios identify the <strong className="text-foreground">career clusters</strong>{" "}
          that match your aspirations. Pick the option that resonates most for each question.
        </div>
      </div>
      {CAREER_GOAL_QUESTIONS.map((q) => (
        <div key={q.id}>
          <p className="text-sm font-semibold mb-3 flex items-start gap-2">
            <span className="text-primary mt-0.5">Q{CAREER_GOAL_QUESTIONS.indexOf(q) + 1}.</span>
            <span>{q.question}</span>
          </p>
          <div className="grid sm:grid-cols-2 gap-2">
            {q.options.map((opt) => {
              const selected = selections[q.id] === opt.id;
              const cluster = CAREER_CLUSTERS[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(q.id, opt.id)}
                  className={cn(
                    "text-left p-3 rounded-xl border transition-all",
                    selected
                      ? "bg-primary/5 border-primary shadow-sm"
                      : "bg-card border-border hover:border-primary/40 hover:bg-secondary/30"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className={cn("text-sm font-medium", selected && "text-primary")}>
                        {opt.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-1 italic">
                        {cluster.name}
                      </p>
                    </div>
                    {selected && (
                      <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 3: Strengths Self-Assessment
// ---------------------------------------------------------------------------
function StrengthsStep({
  profile, onChange,
}: {
  profile: InterestProfile;
  onChange: (dim: StrengthDimension, value: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3">
        <Wrench className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          Rate your current abilities on a <strong className="text-foreground">1–10 scale</strong>.
          Be honest — this helps match you to programs where your natural strengths
          give you an edge. There are no wrong answers.
        </div>
      </div>
      {STRENGTH_DIMENSIONS.map((s) => {
        const value = profile.strengths[s.id];
        const pct = (value / 10) * 100;
        const label =
          value <= 2 ? "Beginner" :
          value <= 4 ? "Developing" :
          value <= 6 ? "Competent" :
          value <= 8 ? "Strong" : "Exceptional";
        return (
          <div
            key={s.id}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between mb-1">
              <div>
                <p className="text-sm font-medium">{s.label}</p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-primary tabular-nums">{value}</span>
                <span className="text-xs text-muted-foreground">/10</span>
                <p className="text-[10px] text-muted-foreground/70">{label}</p>
              </div>
            </div>
            <div className="mt-3">
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={value}
                onChange={(e) => onChange(s.id, parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer bg-secondary outline-none
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                  [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary
                  [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white
                  [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full
                  [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white
                  [&::-moz-range-thumb]:cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--primary) ${pct}%, hsl(var(--secondary)) ${pct}%)`,
                }}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground/60 mt-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <span key={n} className={cn(value >= n && "text-primary/50")}>{n}</span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 4: Work Values
// ---------------------------------------------------------------------------
function WorkValuesStep({
  profile, onChange,
}: {
  profile: InterestProfile;
  onChange: (vals: WorkValueId[]) => void;
}) {
  const selected = profile.workValues;
  const MAX = 3;

  function toggle(id: WorkValueId) {
    if (selected.includes(id)) {
      onChange(selected.filter((v) => v !== id));
    } else if (selected.length < MAX) {
      onChange([...selected, id]);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3">
        <Scale className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          Pick your <strong className="text-foreground">top 3 work values</strong> —
          the things that matter most to you in a future career. We match these
          against what each program's career path typically offers.
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Select exactly 3 values</p>
        <Badge variant={selected.length === MAX ? "default" : "secondary"}>
          {selected.length} of {MAX} selected
        </Badge>
      </div>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {WORK_VALUES.map((wv) => {
          const isSelected = selected.includes(wv.id);
          const disabled = !isSelected && selected.length >= MAX;
          return (
            <button
              key={wv.id}
              type="button"
              onClick={() => toggle(wv.id)}
              disabled={disabled}
              className={cn(
                "text-left p-4 rounded-xl border transition-all relative",
                isSelected
                  ? "bg-primary/5 border-primary shadow-sm"
                  : disabled
                  ? "bg-muted/30 border-border opacity-50 cursor-not-allowed"
                  : "bg-card border-border hover:border-primary/40 hover:bg-secondary/30"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors",
                    isSelected ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"
                  )}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
                <div className="flex-1">
                  <p className={cn("text-sm font-medium", isSelected && "text-primary")}>
                    {wv.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{wv.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
