"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Save, FileText, Plus, Trash2, BookMarked, ArrowRight, BookOpen, GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

type CustomSubject = { id?: string; name: string; grade: string };

const SUBJECTS = [
  { key: "english", label: "English", icon: "EN" },
  { key: "math", label: "Mathematics", icon: "MA" },
  { key: "science", label: "Science", icon: "SC" },
  { key: "filipino", label: "Filipino", icon: "FI" },
  { key: "ict", label: "ICT", icon: "IC" },
  { key: "specializedSubjects", label: "Specialized Subjects", icon: "SP" },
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-80 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Page header */}
      <header>
        <span className="eyebrow">Academic Record</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Academic Information
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          Enter your Senior High School subject grades on a 60–100 scale. Core subjects feed your program recommendation directly; additional subjects are factored into your strengths, weaknesses, and match analysis.
        </p>
        <div className="hairline mt-4" />
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Subjects — academic table */}
        <section aria-label="Core subjects">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="eyebrow">Core Subjects</span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Required SHS Subjects</h3>
            </div>
            <span className="text-xs text-muted-foreground hidden sm:block">Grades on a 60–100 scale</span>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/40 border-b border-border">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold">Subject</th>
                    <th scope="col" className="px-5 py-2.5 text-right eyebrow text-[0.625rem] font-semibold w-44">Grade (60–100)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {SUBJECTS.map((s) => (
                    <tr key={s.key}>
                      <td className="px-5 py-3">
                        <Label htmlFor={s.key} className="flex items-center gap-3 cursor-pointer">
                          <span className="icon-tile icon-tile-neutral h-8 w-8 rounded-md text-[0.625rem] font-semibold shrink-0">
                            {s.icon}
                          </span>
                          <span className="text-sm font-medium text-foreground">{s.label}</span>
                        </Label>
                      </td>
                      <td className="px-5 py-3">
                        <Input
                          id={s.key}
                          type="number"
                          step="0.01"
                          min="60"
                          max="100"
                          placeholder="85–100"
                          value={form[s.key]}
                          onChange={(e) => setForm({ ...form, [s.key]: e.target.value })}
                          className="w-36 sm:w-40 ml-auto text-right"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Additional Subjects — add/remove list */}
        <section aria-label="Additional subjects">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="icon-tile h-8 w-8 rounded-md shrink-0">
                <BookMarked className="h-4 w-4" />
              </span>
              <div>
                <span className="eyebrow">Additional Subjects</span>
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Electives &amp; Other Courses</h3>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addCustom}
              className="border-border bg-card hover:bg-secondary"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Subject
            </Button>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            {custom.length === 0 ? (
              <div className="p-5">
                <div className="rounded-md border border-dashed border-border bg-secondary/30 px-4 py-5 text-center">
                  <BookOpen className="w-6 h-6 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No additional subjects on file.
                  </p>
                  <p className="text-xs text-muted-foreground/80 mt-1 max-w-md mx-auto">
                    Click <span className="font-medium text-foreground">Add Subject</span> to include subjects not listed above (e.g. Research, Physical Education, Arts) — they will be saved and factored into your recommendation analysis alongside the core subjects.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {custom.map((s, idx) => (
                  <li key={idx} className="px-5 py-4">
                    <div className="grid sm:grid-cols-[1fr_160px_auto] gap-3 items-end">
                      <div className="space-y-1.5">
                        <Label htmlFor={`custom-name-${idx}`} className="text-xs font-medium text-foreground">Subject Name</Label>
                        <Input
                          id={`custom-name-${idx}`}
                          type="text"
                          placeholder="e.g. Research, PE, Arts"
                          value={s.name}
                          onChange={(e) => updateCustom(idx, "name", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`custom-grade-${idx}`} className="text-xs font-medium text-foreground">Grade (60–100)</Label>
                        <Input
                          id={`custom-grade-${idx}`}
                          type="number"
                          step="0.01"
                          min="60"
                          max="100"
                          placeholder="85–100"
                          value={s.grade}
                          onChange={(e) => updateCustom(idx, "grade", e.target.value)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCustom(idx)}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-9 w-9 shrink-0"
                        aria-label={`Remove subject ${s.name || idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />Saving…</span>
            ) : (
              <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Grades</span>
            )}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("student-recommendations")} className="border-border bg-card hover:bg-secondary">
            <ArrowRight className="w-4 h-4 mr-2" /> Get Recommendation
          </Button>
        </div>
      </form>

      {/* Transcript aside — quiet nudge */}
      <aside aria-label="Transcript upload">
        <div className="bg-card border border-border rounded-lg">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="icon-tile h-10 w-10 rounded-md shrink-0">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-semibold text-foreground leading-tight">Have a transcript?</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Upload your SHS transcript (PDF or image) and we&apos;ll extract your grades automatically.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate("student-transcript")} className="border-border bg-card hover:bg-secondary shrink-0 self-start sm:self-center">
              <GraduationCap className="w-3.5 h-3.5 mr-1.5" /> Upload Transcript
            </Button>
          </div>
        </div>
      </aside>
    </motion.div>
  );
}
