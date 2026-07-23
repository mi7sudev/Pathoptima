"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Search, School, Award, Brain } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Student Records</h2>
          <p className="text-sm text-muted-foreground">{students.length} students</p>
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(6)].map((_, i) => <div key={i} className="h-48 animate-pulse bg-muted/30 rounded-xl" />)
        ) : students.length === 0 ? (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <GraduationCap className="w-12 h-12 mx-auto mb-2 opacity-40" />
            No students found
          </div>
        ) : (
          students.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="glass border-white/30 card-shadow hover:card-shadow-lg transition-all h-full">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar className="w-11 h-11">
                      <AvatarFallback className="gradient-primary text-white">{s.fullname?.charAt(0)?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate">{s.fullname}</div>
                      <div className="text-xs text-muted-foreground truncate">{s.email}</div>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    {s.profile?.track && (
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-purple-100/60 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">{s.profile.track}</Badge>
                        <span className="text-xs text-muted-foreground">· GWA {s.profile.gwa || "—"}</span>
                      </div>
                    )}
                    {s.profile?.school && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <School className="w-3 h-3" /> {s.profile.school}
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1"><Brain className="w-3 h-3" /> {s._count.recommendations} recs</span>
                      <span className="flex items-center gap-1"><Award className="w-3 h-3" /> {s._count.surveys} surveys</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
