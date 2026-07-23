"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

const OPTIONS = ["Strongly Agree", "Agree", "Disagree", "Strongly Disagree"];
const OPTION_COLORS: Record<string, string> = {
  "Strongly Agree": "text-emerald-600 border-emerald-400",
  "Agree": "text-blue-600 border-blue-400",
  "Disagree": "text-amber-600 border-amber-400",
  "Strongly Disagree": "text-rose-600 border-rose-400",
};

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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  // Group by category
  const categories = [...new Set(questions.map((q) => q.category))];

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-purple-300/40 card-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-purple-500" /> Feedback Survey
              </CardTitle>
              {submitted && (
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Submitted
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
                <h3 className="font-semibold mb-1">Survey Already Completed</h3>
                <p className="text-sm text-muted-foreground mb-4">You can update your responses below. Your previous answers are shown.</p>
              </div>
            ) : (
              <div className="bg-purple-50/50 dark:bg-purple-950/20 rounded-lg p-3 text-sm text-muted-foreground mb-5 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Rate each statement using the Likert scale. Your responses help us improve the recommendation system.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {categories.map((cat) => (
                <div key={cat}>
                  <h3 className="text-sm font-semibold mb-3 text-purple-600 dark:text-purple-400">{cat}</h3>
                  <div className="space-y-4">
                    {questions.filter((q) => q.category === cat).map((q, idx) => (
                      <div key={q.id} className="p-3 rounded-lg glass border-white/20">
                        <Label className="text-sm font-medium block mb-2">
                          {idx + 1}. {q.question}
                        </Label>
                        <RadioGroup
                          value={responses[q.question] || ""}
                          onValueChange={(v) => setResponses({ ...responses, [q.question]: v })}
                          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                        >
                          {OPTIONS.map((opt) => (
                            <div key={opt} className="flex items-center space-x-2">
                              <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                              <Label htmlFor={`${q.id}-${opt}`} className="text-xs cursor-pointer">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <Button type="submit" disabled={submitting} className="w-full gradient-primary text-white hover:opacity-90">
                {submitting ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Submitting...</span>
                ) : (
                  <span className="flex items-center gap-2"><Send className="w-4 h-4" /> Submit Survey</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
