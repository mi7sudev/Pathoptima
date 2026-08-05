"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, School, Brain, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/stores/auth-store";

export function AdminStudents() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [track, setTrack] = useState("ALL");

  useEffect(() => { load(); }, [track]);

  async function load() {
    setLoading(true);
    try {
      const params = track !== "ALL" ? `?track=${track}` : "";
      const res = await apiFetch(`/api/admin/students${params}`);
      setStudents(res.students);
    } catch {} finally { setLoading(false); }
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="Student records">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Records · Student Body</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {students.length} enrolled
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  Student Records
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  Browse the student body by SHS track. Each record shows academic standing, school, and engagement with the recommendation system.
                </p>
              </div>
              <Select value={track} onValueChange={setTrack}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Tracks</SelectItem>
                  <SelectItem value="STEM">STEM</SelectItem>
                  <SelectItem value="ABM">ABM</SelectItem>
                  <SelectItem value="HUMSS">HUMSS</SelectItem>
                  <SelectItem value="TVL">TVL</SelectItem>
                  <SelectItem value="GAS">GAS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Student grid */}
      <section aria-label="Student list">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Directory</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">All Students</h3>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-lg bg-card border border-border animate-pulse" />)}
          </div>
        ) : students.length === 0 ? (
          <div className="bg-card border border-border rounded-lg text-center py-16">
            <GraduationCap className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No students found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <div className="bg-card border border-border rounded-lg h-full flex flex-col">
                  <div className="px-5 py-4 border-b border-border flex items-center gap-3">
                    <Avatar className="w-10 h-10 rounded-md">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium rounded-md">
                        {s.fullname?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-semibold text-sm text-foreground truncate">{s.fullname}</div>
                      <div className="text-xs text-muted-foreground truncate">{s.email}</div>
                    </div>
                  </div>
                  <div className="p-5 space-y-2.5 text-sm flex-1">
                    {s.profile?.track && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wide text-muted-foreground">Track</span>
                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold bg-secondary text-secondary-foreground">{s.profile.track}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide text-muted-foreground">GWA</span>
                      <span className="font-display font-semibold text-foreground">{s.profile?.gwa || "—"}</span>
                    </div>
                    {s.profile?.school && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                        <School className="w-3 h-3 shrink-0" />
                        <span className="truncate">{s.profile.school}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 pt-2 border-t border-border text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Brain className="w-3 h-3" /> {s._count.recommendations} recs</span>
                      <span className="inline-flex items-center gap-1"><Award className="w-3 h-3" /> {s._count.surveys} surveys</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
