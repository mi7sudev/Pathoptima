"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap, FileText, ScrollText, Award, BookOpen, Bell, ArrowRight,
  CheckCircle2, AlertCircle, CalendarDays, ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, Tooltip,
} from "recharts";

export function StudentDashboard() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [meRes, recRes, notifRes] = await Promise.all([
          apiFetch("/api/auth/me"),
          apiFetch("/api/recommendations/history"),
          apiFetch("/api/notifications"),
        ]);
        setData({ me: meRes, recommendations: recRes.recommendations, notifications: notifRes.notifications, unread: notifRes.unread });
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const profile = data?.me?.profile;
  const academic = data?.me?.academic;
  const recentRecs = (data?.recommendations || []).slice(0, 4);

  // Profile completion
  const profileFields = [profile?.school, profile?.track, profile?.gwa, profile?.gender, profile?.age, profile?.graduationYear];
  const academicFields = [academic?.english, academic?.math, academic?.science, academic?.filipino, academic?.ict, academic?.specializedSubjects];
  const completed = [...profileFields, ...academicFields].filter((v) => v !== null && v !== undefined).length;
  const total = profileFields.length + academicFields.length;
  const completion = Math.round((completed / total) * 100);

  // Subject data for radar chart
  const subjectData = academic
    ? [
        { subject: "English", value: academic.english || 0, benchmark: 85 },
        { subject: "Math", value: academic.math || 0, benchmark: 85 },
        { subject: "Science", value: academic.science || 0, benchmark: 85 },
        { subject: "Filipino", value: academic.filipino || 0, benchmark: 83 },
        { subject: "ICT", value: academic.ict || 0, benchmark: 84 },
        { subject: "Specialized", value: academic.specializedSubjects || 0, benchmark: 86 },
      ]
    : [];

  const gwa = profile?.gwa ? Number(profile.gwa) : null;
  const gwaStatus: "excellent" | "good" | "needs_attention" | null =
    gwa === null ? null : gwa >= 90 ? "excellent" : gwa >= 85 ? "good" : "needs_attention";
  const gwaLabel = gwaStatus === "excellent" ? "Excellent Standing" : gwaStatus === "good" ? "Good Standing" : gwaStatus === "needs_attention" ? "Needs Attention" : null;

  const recsCount = data?.recommendations?.length || 0;
  const unreadCount = data?.unread || 0;
  const transcriptReady = !!(academic && profile);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-lg bg-card border border-border animate-pulse" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="h-64 rounded-lg bg-card border border-border animate-pulse" />
          <div className="h-64 rounded-lg bg-card border border-border animate-pulse md:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome / registrar-style header panel */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-label="Welcome">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Office of the Registrar &amp; Guidance</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              Academic Year {new Date().getFullYear()}–{new Date().getFullYear() + 1}
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="min-w-0">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  Welcome, {user?.fullname?.split(" ")[0]}.
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  This is your academic guidance workspace. Review your standing, manage your records, and receive track-aligned college program recommendations based on the CHED framework.
                </p>
                {/* Inline academic facts */}
                <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {profile?.track && (
                    <div className="flex items-center gap-2">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">Track</dt>
                      <dd className="font-medium text-foreground">{profile.track}</dd>
                    </div>
                  )}
                  {profile?.school && (
                    <div className="flex items-center gap-2 min-w-0">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">School</dt>
                      <dd className="font-medium text-foreground truncate">{profile.school}</dd>
                    </div>
                  )}
                  {gwa !== null && (
                    <div className="flex items-center gap-2">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">GWA</dt>
                      <dd className="font-display font-semibold text-foreground">{profile.gwa}</dd>
                      {gwaLabel && (
                        <dd className={`inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold ${
                          gwaStatus === "excellent" ? "status-success"
                            : gwaStatus === "good" ? "status-info"
                            : "status-warning"
                        }`}>
                          {gwaLabel}
                        </dd>
                      )}
                    </div>
                  )}
                </dl>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button onClick={() => navigate("student-recommendations")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <ScrollText className="w-4 h-4 mr-2" /> Get Recommendation
                </Button>
                <Button variant="outline" onClick={() => navigate("student-survey")} className="border-border bg-card hover:bg-secondary">
                  Take Survey
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Academic standing — registrar table style, not card grid */}
      <section aria-label="Academic standing at a glance">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">At a Glance</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Academic Standing</h3>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
            <StatCell label="Profile Completion" value={`${completion}%`} sub={completion >= 80 ? "Nearly complete" : completion >= 50 ? "In progress" : "Action needed"} tone={completion >= 80 ? "success" : completion >= 50 ? "warning" : "danger"} />
            <StatCell label="Recommendations" value={String(recsCount)} sub={recsCount > 0 ? "Generated to date" : "Not yet generated"} tone="neutral" />
            <StatCell label="Academic Record" value={transcriptReady ? "On File" : "Missing"} sub={transcriptReady ? "Grades recorded" : "Enter your grades"} tone={transcriptReady ? "success" : "warning"} />
            <StatCell label="Unread Notices" value={String(unreadCount)} sub={unreadCount > 0 ? "Awaiting review" : "All caught up"} tone={unreadCount > 0 ? "warning" : "neutral"} />
          </dl>
        </div>
      </section>

      {/* Two-column: Profile checklist + Academic summary chart */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile completion checklist */}
        <section aria-label="Record checklist" className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Record Checklist</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Complete your file before requesting recommendations</p>
            </div>
            <div className="p-5 space-y-4 flex-1">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Overall Completion</span>
                  <span className="font-display font-semibold text-foreground">{completion}%</span>
                </div>
                <Progress value={completion} className="h-1.5" />
              </div>
              <ul className="space-y-2.5 text-sm">
                <CheckRow label="Profile Information" done={!!profile} />
                <CheckRow label="Academic Record" done={!!academic} />
                <CheckRow label="Transcript Upload" done={false} pending />
              </ul>
            </div>
            <div className="p-5 pt-0">
              <Button variant="outline" size="sm" className="w-full border-border bg-card hover:bg-secondary justify-center" onClick={() => navigate("student-profile")}>
                Complete Profile <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        </section>

        {/* Academic summary — chart + table */}
        <section aria-label="Academic summary" className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-foreground">Subject Performance</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Grades against program benchmark (dashed)</p>
              </div>
              {gwa !== null && (
                <div className="text-right">
                  <div className="font-display font-semibold text-xl text-foreground">{profile.gwa}</div>
                  <div className="eyebrow mt-0.5">General Average</div>
                </div>
              )}
            </div>
            <div className="p-5">
              {subjectData.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-5 items-center">
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={subjectData} outerRadius="72%">
                      <PolarGrid stroke="rgba(122,92,68,0.18)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                      <PolarRadiusAxis domain={[60, 100]} tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} axisLine={false} />
                      <Radar dataKey="benchmark" stroke="rgba(122,92,68,0.45)" strokeWidth={1} strokeDasharray="4 3" fill="none" />
                      <Radar dataKey="value" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.18} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                  <div>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-left">
                          <th className="py-1.5 pr-2 font-medium text-xs uppercase tracking-wide text-muted-foreground">Subject</th>
                          <th className="py-1.5 px-2 font-medium text-xs uppercase tracking-wide text-muted-foreground text-right">Grade</th>
                          <th className="py-1.5 pl-2 font-medium text-xs uppercase tracking-wide text-muted-foreground text-right">Cutoff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subjectData.map((s) => {
                          const above = s.value >= s.benchmark;
                          return (
                            <tr key={s.subject} className="border-b border-border/50 last:border-0">
                              <td className="py-1.5 pr-2 text-foreground">{s.subject}</td>
                              <td className="py-1.5 px-2 text-right">
                                <span className="font-display font-semibold text-foreground">{s.value}</span>
                              </td>
                              <td className="py-1.5 pl-2 text-right text-muted-foreground">
                                {s.benchmark}
                                {above ? (
                                  <CheckCircle2 className="inline-block w-3 h-3 ml-1.5 text-success" aria-label="Above benchmark" />
                                ) : (
                                  <AlertCircle className="inline-block w-3 h-3 ml-1.5 text-warning" aria-label="Below benchmark" />
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="flex items-center gap-4 pt-3 text-[0.7rem] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0.5 bg-[var(--chart-1)]" /> Your grade
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0 border-t border-dashed border-muted-foreground/60" /> Program benchmark
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground mb-3">No academic records yet</p>
                  <Button variant="outline" size="sm" onClick={() => navigate("student-academic")} className="border-border bg-card hover:bg-secondary">
                    Enter Grades
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Recent recommendations + Notices */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent recommendations — table style */}
        <section aria-label="Recent recommendations" className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-foreground">Recent Recommendations</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate("student-history")} className="text-muted-foreground hover:text-foreground h-7 px-2 text-xs">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
            <div className="flex-1">
              {recentRecs.length > 0 ? (
                <ul className="divide-y divide-border">
                  {recentRecs.map((rec: any) => {
                    const conf = Number(rec.confidence);
                    const confTone = conf >= 80 ? "status-success" : conf >= 60 ? "status-info" : "status-warning";
                    return (
                      <li key={rec.id}>
                        <button
                          onClick={() => navigate("student-history")}
                          className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left hover:bg-secondary/50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="icon-tile h-8 w-8 shrink-0 rounded-md">
                              <GraduationCap className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="font-medium text-sm text-foreground truncate">{rec.recommendedProgram}</div>
                              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <CalendarDays className="w-3 h-3" />
                                {new Date(rec.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <div className="font-display font-semibold text-sm text-foreground">{rec.confidence}%</div>
                              <div className="text-[0.625rem] text-muted-foreground uppercase tracking-wide">Confidence</div>
                            </div>
                            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold ${confTone}`}>
                              {conf >= 80 ? "Strong" : conf >= 60 ? "Good" : "Developing"}
                            </span>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="text-center py-12 px-5">
                  <ScrollText className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground mb-3">No recommendations on file yet</p>
                  <Button size="sm" onClick={() => navigate("student-recommendations")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Generate First Recommendation
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Notices */}
        <section aria-label="Notices" className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg h-full flex flex-col">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-foreground">Notices</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate("student-notifications")} className="text-muted-foreground hover:text-foreground h-7 px-2 text-xs" aria-label="View all notices">
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="flex-1 max-h-96 overflow-y-auto">
              {(data?.notifications || []).slice(0, 6).map((n: any) => (
                <div key={n.id} className={`px-5 py-3 border-b border-border/50 last:border-0 ${n.read ? "opacity-65" : ""}`}>
                  <div className="flex items-start gap-2">
                    {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" aria-label="Unread" />}
                    <div className="min-w-0">
                      <div className="font-medium text-xs text-foreground">{n.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</div>
                    </div>
                  </div>
                </div>
              ))}
              {(data?.notifications || []).length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-12">No notices</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCell({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: "success" | "warning" | "danger" | "neutral" }) {
  const dotClass = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : tone === "danger" ? "bg-destructive" : "bg-muted-foreground/50";
  return (
    <div className="px-5 py-4">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${dotClass}`} />
        <span className="eyebrow text-[0.625rem]">{label}</span>
      </div>
      <div className="font-display text-2xl font-semibold text-foreground leading-none">{value}</div>
      <div className="text-[0.6875rem] text-muted-foreground mt-1.5">{sub}</div>
    </div>
  );
}

function CheckRow({ label, done, pending }: { label: string; done: boolean; pending?: boolean }) {
  return (
    <li className="flex items-center justify-between py-1">
      <span className="text-muted-foreground">{label}</span>
      {done ? (
        <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-success rounded px-1.5 py-0.5">
          <CheckCircle2 className="w-3 h-3" /> Complete
        </span>
      ) : pending ? (
        <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-warning rounded px-1.5 py-0.5">
          <AlertCircle className="w-3 h-3" /> Pending
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-warning rounded px-1.5 py-0.5">
          <AlertCircle className="w-3 h-3" /> Incomplete
        </span>
      )}
    </li>
  );
}
