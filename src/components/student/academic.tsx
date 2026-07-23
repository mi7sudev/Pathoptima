"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Save, FileText, Brain, Plus, Trash2, BookMarked } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

type CustomSubject = { id?: string; name: string; grade: string };

const SUBJECTS = [
  { key: "english", label: "English", icon: "📚", color: "from-[#95271D] to-[#B33B2A]" },
  { key: "math", label: "Mathematics", icon: "🔢", color: "from-[#B33B2A] to-[#C44521]" },
  { key: "science", label: "Science", icon: "🔬", color: "from-[#C44521] to-[#E89B3C]" },
  { key: "filipino", label: "Filipino", icon: "🇵🇭", color: "from-[#E89B3C] to-[#D4A537]" },
  { key: "ict", label: "ICT", icon: "💻", color: "from-[#D4A537] to-[#E89B3C]" },
  { key: "specializedSubjects", label: "Specialized Subjects", icon: "🎯", color: "from-[#B33B2A] to-[#95271D]" },
] as const;

export function StudentAcademic() {
  const navigate = useRouterStore((s) => s.navigate);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({
    english: "", math: "", science: "", filipino: "", ict: "", specializedSubjects: "",
  });
  const [custom, setCustom] = useState<CustomSubject[]>([]);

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
        if (Array.isArray(res.customSubjects)) {
          setCustom(
            res.customSubjects.map((s: any) => ({
              id: s.id,
              name: s.name || "",
              grade: s.grade != null ? s.grade.toString() : "",
            }))
          );
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  function addCustom() {
    setCustom((c) => [...c, { name: "", grade: "" }]);
  }

  function removeCustom(idx: number) {
    setCustom((c) => c.filter((_, i) => i !== idx));
  }

  function updateCustom(idx: number, field: "name" | "grade", value: string) {
    setCustom((c) => c.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data: any = {};
      for (const k of Object.keys(form)) {
        if (form[k] !== "") data[k] = parseFloat(form[k]);
      }
      // Validate & normalize custom subjects
      const cleanCustom = custom
        .map((s) => ({ name: s.name.trim(), grade: s.grade }))
        .filter((s) => s.name !== "" && s.grade !== "");
      // validate grades
      for (const s of cleanCustom) {
        const g = parseFloat(s.grade);
        if (isNaN(g) || g < 60 || g > 100) {
          throw new Error(`Grade for "${s.name}" must be between 60 and 100.`);
        }
        (s as any).grade = g;
      }
      data.customSubjects = cleanCustom;

      await apiFetch("/api/academic", { method: "PUT", body: JSON.stringify(data) });
      toast({
        title: "Academic record saved",
        description:
          cleanCustom.length > 0
            ? `Your grades and ${cleanCustom.length} additional subject${cleanCustom.length > 1 ? "s" : ""} have been updated.`
            : "Your grades have been updated.",
      });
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
              <BookOpen className="w-5 h-5 text-[#95271D]" /> Academic Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Core subjects */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Core Subjects</h3>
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
              </div>

              {/* Custom / additional subjects */}
              <div className="pt-2 border-t border-border/60">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                    <BookMarked className="w-4 h-4" /> Additional Subjects
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addCustom}
                    className="glass border-[#95271D]/40 text-[#95271D] hover:bg-[#95271D]/10"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Subject
                  </Button>
                </div>

                {custom.length === 0 ? (
                  <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 border border-dashed border-border">
                    No additional subjects yet. Click <span className="font-medium text-[#95271D]">Add Subject</span> to include subjects not listed above (e.g. Research, Physical Education, Arts, etc.) — they&apos;ll be saved and factored into your recommendation analysis just like the core subjects.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {custom.map((s, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid sm:grid-cols-[1fr_140px_auto] gap-3 items-end"
                      >
                        <div className="space-y-2">
                          <Label htmlFor={`custom-name-${idx}`} className="text-xs">Subject Name</Label>
                          <Input
                            id={`custom-name-${idx}`}
                            type="text"
                            placeholder="e.g. Research, PE, Arts"
                            value={s.name}
                            onChange={(e) => updateCustom(idx, "name", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`custom-grade-${idx}`} className="text-xs">Grade (60-100)</Label>
                          <Input
                            id={`custom-grade-${idx}`}
                            type="number"
                            step="0.01"
                            min="60"
                            max="100"
                            placeholder="85-100"
                            value={s.grade}
                            onChange={(e) => updateCustom(idx, "grade", e.target.value)}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeCustom(idx)}
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          title="Remove subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
                💡 Enter grades on a scale of 60-100. Core subjects feed the Decision Tree model directly; additional subjects are saved and included in your strengths, weaknesses, and match analysis for recommendations.
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button type="submit" disabled={saving} className="gradient-primary text-white hover:opacity-90">
                  {saving ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</span>
                  ) : (
                    <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Grades</span>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("student-recommendations")} className="glass border-[#95271D]/30">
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
              <Button variant="outline" size="sm" onClick={() => navigate("student-transcript")} className="glass border-[#95271D]/30">
                Upload Transcript
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
