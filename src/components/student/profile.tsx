"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User, School, Calendar, Save, BookOpen, FileText, ArrowRight,
  CheckCircle2, AlertCircle, GraduationCap, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function StudentProfile() {
  const user = useAuthStore((s) => s.user);
  const navigate = useRouterStore((s) => s.navigate);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    school: "",
    track: "",
    gwa: "",
    gender: "",
    age: "",
    graduationYear: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/profile");
        const p = res.profile;
        if (p) {
          setForm({
            school: p.school || "",
            track: p.track || "",
            gwa: p.gwa?.toString() || "",
            gender: p.gender || "",
            age: p.age?.toString() || "",
            graduationYear: p.graduationYear?.toString() || "",
          });
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          school: form.school || undefined,
          track: form.track || undefined,
          gwa: form.gwa ? parseFloat(form.gwa) : undefined,
          gender: form.gender || undefined,
          age: form.age ? parseInt(form.age) : undefined,
          graduationYear: form.graduationYear ? parseInt(form.graduationYear) : undefined,
        }),
      });
      toast({ title: "Profile updated", description: "Your profile has been saved successfully." });
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  }

  // Profile completion — drives the Record Summary aside
  const fields = [
    { key: "school", label: "School", icon: School, value: form.school },
    { key: "track", label: "SHS Track", icon: BookOpen, value: form.track },
    { key: "gwa", label: "General Weighted Average", icon: GraduationCap, value: form.gwa },
    { key: "gender", label: "Gender", icon: User, value: form.gender },
    { key: "age", label: "Age", icon: User, value: form.age },
    { key: "graduationYear", label: "Graduation Year", icon: Calendar, value: form.graduationYear },
  ];
  const filled = fields.filter((f) => f.value !== "" && f.value !== null && f.value !== undefined).length;
  const completion = Math.round((filled / fields.length) * 100);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="h-[28rem] rounded-lg bg-card border border-border animate-pulse lg:col-span-2" />
          <div className="h-[28rem] rounded-lg bg-card border border-border animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Page header */}
      <header>
        <span className="eyebrow">Student Record</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          My Profile
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          Maintain your personal and academic details. This record informs every program recommendation PathOptima generates on your behalf, in line with the CHED framework.
        </p>
        <div className="hairline mt-4" />
      </header>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Personal Information form */}
        <section aria-label="Personal information" className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2.5">
              <span className="icon-tile h-8 w-8 rounded-md shrink-0">
                <User className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-foreground leading-tight">Personal Information</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Account name and email are read-only.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-6">
              {/* Read-only identity — definition list */}
              <div>
                <span className="eyebrow text-[0.625rem] block mb-3">Identity</span>
                <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 rounded-md border border-border bg-secondary/30 divide-y sm:divide-y-0 divide-border sm:border-0 sm:bg-transparent">
                  <div className="px-4 py-3 sm:py-0 sm:px-0">
                    <dt className="eyebrow text-[0.625rem] mb-1">Full Name</dt>
                    <dd className="text-sm font-medium text-foreground">{user?.fullname || "—"}</dd>
                  </div>
                  <div className="px-4 py-3 sm:py-0 sm:px-0">
                    <dt className="eyebrow text-[0.625rem] mb-1">Email Address</dt>
                    <dd className="text-sm font-medium text-foreground break-all">{user?.email || "—"}</dd>
                  </div>
                </dl>
              </div>

              {/* Editable academic details */}
              <div>
                <span className="eyebrow text-[0.625rem] block mb-3">Academic Details</span>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="school" className="text-xs font-medium text-foreground">School</Label>
                    <div className="relative">
                      <School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input id="school" placeholder="Manila Science High School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="track" className="text-xs font-medium text-foreground">SHS Track</Label>
                    <Select value={form.track} onValueChange={(v) => setForm({ ...form, track: v })}>
                      <SelectTrigger><SelectValue placeholder="Select track" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="STEM">STEM — Science, Technology, Engineering, Mathematics</SelectItem>
                        <SelectItem value="ABM">ABM — Accountancy, Business, Management</SelectItem>
                        <SelectItem value="HUMSS">HUMSS — Humanities and Social Sciences</SelectItem>
                        <SelectItem value="TVL">TVL — Technical-Vocational Livelihood</SelectItem>
                        <SelectItem value="GAS">GAS — General Academic Strand</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mt-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="gwa" className="text-xs font-medium text-foreground">GWA</Label>
                    <Input id="gwa" type="number" step="0.01" min="60" max="100" placeholder="91.50" value={form.gwa} onChange={(e) => setForm({ ...form, gwa: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="gender" className="text-xs font-medium text-foreground">Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="age" className="text-xs font-medium text-foreground">Age</Label>
                    <Input id="age" type="number" min="15" max="60" placeholder="17" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="gradYear" className="text-xs font-medium text-foreground">Graduation Year</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input id="gradYear" type="number" min="2000" max="2030" placeholder="2024" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="pl-9" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {saving ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />Saving…</span>
                  ) : (
                    <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Profile</span>
                  )}
                </Button>
                <Button type="button" variant="ghost" onClick={() => navigate("student-dashboard")} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4 mr-1.5" /> Cancel
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* Right: Record Summary aside */}
        <aside aria-label="Record summary" className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Record Summary</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Profile completeness and related records</p>
            </div>

            <div className="p-5 space-y-5 flex-1">
              {/* Completion */}
              <div>
                <div className="flex justify-between items-baseline text-sm mb-1.5">
                  <span className="text-muted-foreground">Profile Completion</span>
                  <span className="font-display font-semibold text-foreground text-base">{completion}%</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${completion}%` }} />
                </div>
                <p className="text-[0.6875rem] text-muted-foreground mt-1.5">
                  {completion === 100
                    ? "All required fields are on file."
                    : completion >= 50
                      ? "Most fields are complete."
                      : "Action needed — complete your record."}
                </p>
              </div>

              {/* Checklist */}
              <div>
                <span className="eyebrow text-[0.625rem] block mb-2">Fields on File</span>
                <ul className="divide-y divide-border border-y border-border">
                  {fields.map((f) => {
                    const Icon = f.icon;
                    const done = f.value !== "" && f.value !== null && f.value !== undefined;
                    return (
                      <li key={f.key} className="flex items-center justify-between py-2">
                        <span className="text-sm text-muted-foreground flex items-center gap-2 min-w-0">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{f.label}</span>
                        </span>
                        {done
                          ? <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-label="On file" />
                          : <AlertCircle className="w-4 h-4 text-muted-foreground/40 shrink-0" aria-label="Missing" />}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Quick links */}
              <div className="pt-1 space-y-2">
                <span className="eyebrow text-[0.625rem] block mb-2">Related Records</span>
                <Button variant="outline" size="sm" onClick={() => navigate("student-academic")} className="w-full justify-between border-border bg-card hover:bg-secondary h-9">
                  <span className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> Academic Information</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigate("student-transcript")} className="w-full justify-between border-border bg-card hover:bg-secondary h-9">
                  <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Transcript</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
