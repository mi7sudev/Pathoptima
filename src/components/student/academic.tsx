"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Save, FileText, Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

const SUBJECTS = [
  { key: "english", label: "English", icon: "📚", color: "from-blue-500 to-indigo-600" },
  { key: "math", label: "Mathematics", icon: "🔢", color: "from-violet-500 to-purple-600" },
  { key: "science", label: "Science", icon: "🔬", color: "from-emerald-500 to-teal-600" },
  { key: "filipino", label: "Filipino", icon: "🇵🇭", color: "from-amber-500 to-orange-600" },
  { key: "ict", label: "ICT", icon: "💻", color: "from-pink-500 to-rose-600" },
  { key: "specializedSubjects", label: "Specialized Subjects", icon: "🎯", color: "from-fuchsia-500 to-purple-600" },
] as const;

export function StudentAcademic() {
  const navigate = useRouterStore((s) => s.navigate);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({
    english: "", math: "", science: "", filipino: "", ict: "", specializedSubjects: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/academic");
        const a = res.academic;
        if (a) {
          setForm({
            english: a.english?.toString() || "",
            math: a.math?.toString() || "",
            science: a.science?.toString() || "",
            filipino: a.filipino?.toString() || "",
            ict: a.ict?.toString() || "",
            specializedSubjects: a.specializedSubjects?.toString() || "",
          });
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data: any = {};
      for (const k of Object.keys(form)) {
        if (form[k]) data[k] = parseFloat(form[k]);
      }
      await apiFetch("/api/academic", { method: "PUT", body: JSON.stringify(data) });
      toast({ title: "Academic record saved", description: "Your grades have been updated." });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  }

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass border-white/30 card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-500" /> Academic Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SUBJECTS.map((s) => (
                  <div key={s.key} className="space-y-2">
                    <Label htmlFor={s.key} className="flex items-center gap-2">
                      <span className={`w-7 h-7 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center text-xs`}>
                        {s.icon}
                      </span>
                      {s.label}
                    </Label>
                    <Input
                      id={s.key}
                      type="number"
                      step="0.01"
                      min="60"
                      max="100"
                      placeholder="85-100"
                      value={form[s.key]}
                      onChange={(e) => setForm({ ...form, [s.key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>

              <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
                💡 Enter grades on a scale of 60-100. These grades will be used by the Decision Tree model to generate your college program recommendations.
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button type="submit" disabled={saving} className="gradient-primary text-white hover:opacity-90">
                  {saving ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</span>
                  ) : (
                    <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Grades</span>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("student-recommendations")} className="glass border-purple-300/40">
                  <Brain className="w-4 h-4 mr-2" /> Get Recommendation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <Card className="glass border-white/30 card-shadow">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Have a transcript?</h3>
              <p className="text-sm text-muted-foreground mb-3">Upload your SHS transcript (PDF or image) and we&apos;ll extract your grades automatically.</p>
              <Button variant="outline" size="sm" onClick={() => navigate("student-transcript")} className="glass border-purple-300/40">
                Upload Transcript
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
