"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList, Send, CheckCircle2, AlertCircle, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

const OPTIONS = ["Strongly Agree", "Agree", "Disagree", "Strongly Disagree"];

export function StudentSurvey() {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/survey");
        setQuestions(res.questions || []);
        if (res.responses?.length > 0) {
          setSubmitted(true);
          const map: Record<string, string> = {};
          res.responses.forEach((r: any) => { map[r.question] = r.answer; });
          setResponses(map);
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const unanswered = questions.filter((q) => !responses[q.question]);
    if (unanswered.length > 0) {
      toast({ title: "Incomplete survey", description: `Please answer all questions (${unanswered.length} remaining).`, variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/survey", {
        method: "POST",
        body: JSON.stringify({
          responses: questions.map((q) => ({
            question: q.question,
            answer: responses[q.question],
            category: q.category,
          })),
        }),
      });
      setSubmitted(true);
      toast({ title: "Survey submitted!", description: "Thank you for your feedback." });
    } catch (err: any) {
      toast({ title: "Submission failed", description: err.message, variant: "destructive" });
    } finally { setSubmitting(false); }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-80 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  // Group by category
  const categories = [...new Set(questions.map((q) => q.category))];
  const answeredCount = questions.filter((q) => responses[q.question]).length;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      {/* Page header */}
      <header>
        <span className="eyebrow">Account</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Feedback Survey
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          Your candid feedback helps PathOptima refine its guidance framework and recommendation system. Responses are confidential and reviewed in aggregate.
        </p>
        <div className="hairline mt-4" />
      </header>

      {/* Already-completed banner OR intro hint */}
      {submitted ? (
        <div className="status-success rounded-lg p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-sm font-semibold">Survey Already Completed</h3>
            <p className="text-sm mt-0.5 opacity-90">Your previous responses are shown below. You may update any answer and resubmit at any time.</p>
          </div>
        </div>
      ) : (
        <div className="bg-secondary/40 border border-border rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            Rate each statement using the four-point Likert scale. Select the option that best reflects your experience. All questions must be answered before submission.
          </p>
        </div>
      )}

      {/* Progress strip */}
      <div className="flex items-baseline justify-between text-sm">
        <span className="eyebrow">Progress</span>
        <span className="text-muted-foreground">
          <span className="font-display font-semibold text-foreground">{answeredCount}</span>
          <span className="mx-1">of</span>
          <span className="font-display font-semibold text-foreground">{questions.length}</span>
          <span className="ml-1">answered</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {categories.map((cat) => {
          const catQuestions = questions.filter((q) => q.category === cat);
          return (
            <section key={cat} aria-label={cat}>
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                {/* Panel header */}
                <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="icon-tile h-9 w-9 rounded-md shrink-0">
                      <ClipboardList className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-foreground leading-tight">{cat}</h3>
                      <p className="text-[0.6875rem] text-muted-foreground mt-0.5">
                        {catQuestions.length} {catQuestions.length === 1 ? "statement" : "statements"}
                      </p>
                    </div>
                  </div>
                </div>
                {/* Questions */}
                <ul className="divide-y divide-border">
                  {catQuestions.map((q, idx) => {
                    const selected = responses[q.question];
                    return (
                      <li key={q.id} className="px-5 py-4">
                        <fieldset>
                          <legend className="text-sm font-medium text-foreground mb-3 flex items-start gap-2">
                            <span className="font-display font-semibold text-muted-foreground shrink-0">{idx + 1}.</span>
                            <span className="min-w-0">{q.question}</span>
                          </legend>
                          <RadioGroup
                            value={selected || ""}
                            onValueChange={(v) => setResponses({ ...responses, [q.question]: v })}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
                          >
                            {OPTIONS.map((opt, i) => {
                              const letter = String.fromCharCode(65 + i);
                              const isChecked = selected === opt;
                              return (
                                <Label
                                  key={opt}
                                  htmlFor={`${q.id}-${opt}`}
                                  className={`flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer transition-colors ${
                                    isChecked
                                      ? "border-primary/40 bg-primary/5"
                                      : "border-border bg-card hover:bg-secondary/60"
                                  }`}
                                >
                                  <RadioGroupItem value={opt} id={`${q.id}-${opt}`} className="shrink-0" />
                                  <span
                                    className={`inline-flex items-center justify-center w-5 h-5 rounded text-[0.625rem] font-semibold shrink-0 ${
                                      isChecked
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-secondary text-secondary-foreground border border-border"
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {letter}
                                  </span>
                                  <span className={`text-xs leading-tight ${isChecked ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                                    {opt}
                                  </span>
                                </Label>
                              );
                            })}
                          </RadioGroup>
                        </fieldset>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}

        {/* Action row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:justify-end pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setResponses({});
              toast({ title: "Responses cleared", description: "You can re-enter your answers and submit again." });
            }}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            <RefreshCw className="w-4 h-4 mr-2" /> Clear responses
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send className="w-4 h-4" /> Submit Survey
              </span>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
