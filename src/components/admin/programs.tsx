"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, Briefcase, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">College Programs</h2>
          <p className="text-sm text-muted-foreground">{programs.length} programs</p>
        </div>
        <Button onClick={openNew} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Program
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {programs.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Card className="glass border-border card-shadow hover:card-shadow-lg transition-all h-full">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="h-8 w-8">
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(p.id)} className="h-8 w-8 text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-sm mb-1 text-foreground">{p.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{p.description}</p>
                <div className="flex flex-wrap gap-1 mb-2">
                  {p.trackMatch?.map((t: string) => (
                    <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                  ))}
                </div>
                <div className="text-xs text-muted-foreground">
                  <Briefcase className="w-3 h-3 inline mr-1" />
                  {p.careers?.length || 0} careers
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="glass-strong max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Program" : "Add Program"}</DialogTitle>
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
