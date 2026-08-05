"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, Briefcase, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AdminPrograms() {
  const { toast } = useToast();
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", trackMatch: "", careers: "" });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const res = await apiFetch("/api/admin/programs");
      setPrograms(res.programs);
    } catch {} finally { setLoading(false); }
  }

  function openNew() {
    setEditing(null);
    setForm({ name: "", description: "", trackMatch: "STEM", careers: "" });
    setShowForm(true);
  }

  function openEdit(p: any) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || "",
      trackMatch: p.trackMatch?.join(", ") || "",
      careers: p.careers?.join(", ") || "",
    });
    setShowForm(true);
  }

  async function save() {
    try {
      const body = {
        name: form.name,
        description: form.description,
        trackMatch: form.trackMatch.split(",").map((s) => s.trim()).filter(Boolean),
        careers: form.careers.split(",").map((s) => s.trim()).filter(Boolean),
      };
      if (editing) {
        await apiFetch(`/api/admin/programs/${editing.id}`, { method: "PATCH", body: JSON.stringify(body) });
        toast({ title: "Program updated" });
      } else {
        await apiFetch("/api/admin/programs", { method: "POST", body: JSON.stringify(body) });
        toast({ title: "Program created" });
      }
      setShowForm(false);
      await load();
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this program?")) return;
    try {
      await apiFetch(`/api/admin/programs/${id}`, { method: "DELETE" });
      toast({ title: "Program deleted" });
      await load();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="College programs">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Catalog · Degree Programs</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {programs.length} programs
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  College Programs
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  Manage the program catalog. Each program maps to one or more SHS tracks and lists related career paths.
                </p>
              </div>
              <Button onClick={openNew} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" /> Add Program
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Programs grid */}
      <section aria-label="Program directory">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Directory</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">All Programs</h3>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-56 rounded-lg bg-card border border-border animate-pulse" />)}
          </div>
        ) : programs.length === 0 ? (
          <div className="bg-card border border-border rounded-lg text-center py-16">
            <GraduationCap className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No programs in the catalog yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {programs.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <div className="bg-card border border-border rounded-lg h-full flex flex-col">
                  <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="icon-tile h-9 w-9 shrink-0 rounded-md">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <h3 className="font-display font-semibold text-sm text-foreground leading-tight">{p.name}</h3>
                    </div>
                    <div className="flex gap-0.5 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="h-7 w-7" aria-label="Edit program">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(p.id)} className="h-7 w-7 text-destructive hover:text-destructive" aria-label="Delete program">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-muted-foreground line-clamp-3 mb-3 flex-1">{p.description}</p>
                    <div className="space-y-2.5">
                      <div>
                        <div className="text-[0.625rem] uppercase tracking-wide text-muted-foreground mb-1.5">Matching Tracks</div>
                        <div className="flex flex-wrap gap-1">
                          {p.trackMatch?.map((t: string) => (
                            <span key={t} className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-[0.625rem] font-semibold text-secondary-foreground">{t}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t border-border">
                        <Briefcase className="w-3 h-3" />
                        {p.careers?.length || 0} career paths
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Edit Program" : "Add Program"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Program Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="BS Computer Science" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Program description..." rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Matching Tracks (comma-separated)</Label>
              <Input value={form.trackMatch} onChange={(e) => setForm({ ...form, trackMatch: e.target.value })} placeholder="STEM, TVL" />
            </div>
            <div className="space-y-2">
              <Label>Careers (comma-separated)</Label>
              <Textarea value={form.careers} onChange={(e) => setForm({ ...form, careers: e.target.value })} placeholder="Software Engineer, Data Scientist" rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={save} className="bg-primary text-primary-foreground hover:bg-primary/90">{editing ? "Save" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
