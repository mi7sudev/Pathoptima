"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap, FileText, Brain, Award, BookOpen, Bell, ArrowRight,
  CheckCircle2, AlertCircle, Clock, TrendingUp, CalendarDays,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  const recentRecs = (data?.recommendations || []).slice(0, 3);

  // Profile completion
  const profileFields = [profile?.school, profile?.track, profile?.gwa, profile?.gender, profile?.age, profile?.graduationYear];
  const academicFields = [academic?.english, academic?.math, academic?.science, academic?.filipino, academic?.ict, academic?.specializedSubjects];
  const completed = [...profileFields, ...academicFields].filter((v) => v !== null && v !== undefined).length;
  const total = profileFields.length + academicFields.length;
  const completion = Math.round((completed / total) * 100);

  // Subject data for radar chart — with a program-cutoff benchmark overlay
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

  // Determine academic standing from GWA
  const gwa = profile?.gwa ? Number(profile.gwa) : null;
  const gwaStatus: "excellent" | "good" | "needs_attention" | null =
    gwa === null ? null : gwa >= 90 ? "excellent" : gwa >= 85 ? "good" : "needs_attention";
  const gwaLabel = gwaStatus === "excellent" ? "Excellent" : gwaStatus === "good" ? "Good Standing" : gwaStatus === "needs_attention" ? "Needs Attention" : null;

  // Stat tiles — semantic color discipline
  const recsCount = data?.recommendations?.length || 0;
  const unreadCount = data?.unread || 0;
  const transcriptReady = !!(academic && profile);

  const stats = [
    {
      label: "Profile Completion",
      value: `${completion}%`,
      icon: Award,
      tone: completion >= 80 ? "success" : completion >= 50 ? "warning" : "danger",
      sub: completion >= 80 ? "Nearly complete" : completion >= 50 ? "In progress" : "Action needed",
    },
    {
      label: "Recommendations",
      value: recsCount,
      icon: Brain,
      tone: "neutral",
      sub: recsCount > 0 ? "Generated to date" : "Not yet generated",
    },
    {
      label: "Academic Record",
      value: transcriptReady ? "On File" : "Missing",
      icon: FileText,
      tone: transcriptReady ? "success" : "warning",
      sub: transcriptReady ? "Grades recorded" : "Enter your grades",
    },
    {
      label: "Unread Notices",
      value: unreadCount,
      icon: Bell,
      tone: unreadCount > 0 ? "warning" : "neutral",
      sub: unreadCount > 0 ? "Awaiting your review" : "All caught up",
    },
  ] as const;

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glass border-border">
            <CardContent className="p-6 h-32 animate-pulse bg-muted/30" />
          </Card>
        ))}
      </div>
    );
  }

  const tileToneClass = (tone: string) => {
    switch (tone) {
      case "success": return "icon-tile-success";
      case "warning": return "icon-tile-warning";
      case "danger": return "icon-tile-warning";
      case "info": return "icon-tile-info";
      case "neutral": return "icon-tile-neutral";
      default: return "icon-tile-neutral";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-border hero-shadow overflow-hidden relative">
          <CardContent className="p-6 sm:p-8 relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <span className="eyebrow mb-2 inline-block">Overview</span>
                <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight mb-1.5">
                  Welcome back, {user?.fullname?.split(" ")[0]}.
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  {profile?.track && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-medium text-foreground/80">{profile.track} Track</span>
                    </span>
                  )}
                  {profile?.school && (
                    <>
                      <span className="text-border">·</span>
                      <span>{profile.school}</span>
                    </>
                  )}
                  {gwa !== null && (
                    <>
                      <span className="text-border">·</span>
                      <span>GWA <span className="stat-value text-base align-middle">{profile.gwa}</span></span>
                      {gwaLabel && (
                        <span
                          className={`ml-1 inline-flex items-center rounded-full px-2 py-0.5 text-[0.625rem] font-semibold ${
                            gwaStatus === "excellent" ? "status-success"
                              : gwaStatus === "good" ? "status-info"
                              : "status-warning"
                          }`}
                        >
                          {gwaLabel}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button onClick={() => navigate("student-recommendations")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Brain className="w-4 h-4 mr-2" /> Get Recommendation
                </Button>
                <Button variant="outline" onClick={() => navigate("student-survey")} className="border-border bg-card hover:bg-secondary">
                  Take Survey
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="glass border-border card-shadow stat-tile h-full">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-1">
                  <span className="eyebrow">{stat.label}</span>
                  <span className={`icon-tile h-8 w-8 ${tileToneClass(stat.tone)}`}>
                    <stat.icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="stat-value text-[1.6rem] leading-none mt-2">{stat.value}</div>
                <div className="text-[0.75rem] text-muted-foreground mt-1.5">{stat.sub}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile completion */}
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Award className="w-4 h-4 text-primary" /> Profile Completion
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-semibold stat-value text-base">{completion}%</span>
              </div>
              <Progress value={completion} className="h-1.5" />
            </div>
            <div className="space-y-2 text-sm pt-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Profile Information</span>
                {profile ? (
                  <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-success rounded-full px-2 py-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Complete
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-warning rounded-full px-2 py-0.5">
                    <AlertCircle className="w-3 h-3" /> Incomplete
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Academic Record</span>
                {academic ? (
                  <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-success rounded-full px-2 py-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Complete
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-warning rounded-full px-2 py-0.5">
                    <AlertCircle className="w-3 h-3" /> Incomplete
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Transcript Upload</span>
                <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium status-warning rounded-full px-2 py-0.5">
                  <AlertCircle className="w-3 h-3" /> Pending
                </span>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full border-border bg-card hover:bg-secondary mt-1" onClick={() => navigate("student-profile")}>
              Complete Profile <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>

        {/* Academic summary chart */}
        <Card className="glass border-border card-shadow lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
                <BookOpen className="w-4 h-4 text-primary" /> Academic Summary
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Subject performance against program benchmark (dashed)</p>
            </div>
            {gwa !== null && (
              <div className="text-right">
                <div className="stat-value text-xl">{profile.gwa}</div>
                <div className="eyebrow mt-0.5">General Average</div>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {subjectData.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <ResponsiveContainer width="100%" height={230}>
                  <RadarChart data={subjectData} outerRadius="72%">
                    <PolarGrid stroke="rgba(122,92,68,0.18)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                    <PolarRadiusAxis domain={[60, 100]} tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} axisLine={false} />
                    {/* Benchmark overlay — the program-cutoff polygon */}
                    <Radar dataKey="benchmark" stroke="rgba(122,92,68,0.45)" strokeWidth={1} strokeDasharray="4 3" fill="none" />
                    {/* Student's actual performance */}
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
                <div className="space-y-1.5">
                  {subjectData.map((s) => {
                    const aboveBenchmark = s.value >= s.benchmark;
                    return (
                      <div key={s.subject} className="flex items-center justify-between text-sm py-1 border-b border-border/40 last:border-0">
                        <span className="text-muted-foreground">{s.subject}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[0.65rem] text-muted-foreground/70">cutoff {s.benchmark}</span>
                          <span className="stat-value text-base">{s.value}</span>
                          {aboveBenchmark ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-success" aria-label="Above benchmark" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-warning" aria-label="Below benchmark" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex items-center gap-4 pt-2 text-[0.7rem] text-muted-foreground">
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
          </CardContent>
        </Card>
      </div>

      {/* Recent recommendations + Notifications */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="glass border-border card-shadow lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <TrendingUp className="w-4 h-4 text-primary" /> Recent Recommendations
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("student-history")} className="text-muted-foreground hover:text-foreground">
              View All <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5 max-h-80 overflow-y-auto">
            {recentRecs.length > 0 ? (
              recentRecs.map((rec: any) => {
                const conf = Number(rec.confidence);
                const confTone = conf >= 80 ? "status-success" : conf >= 60 ? "status-info" : "status-warning";
                return (
                  <div key={rec.id} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="icon-tile h-9 w-9 shrink-0">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{rec.recommendedProgram}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <CalendarDays className="w-3 h-3" />
                          {new Date(rec.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                        </div>
                      </div>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${confTone}`}>
                      {rec.confidence}%
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12">
                <Brain className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No recommendations yet</p>
                <Button size="sm" onClick={() => navigate("student-recommendations")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Generate First Recommendation
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Bell className="w-4 h-4 text-primary" /> Notices
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("student-notifications")} className="text-muted-foreground hover:text-foreground">
              <ArrowRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto">
            {(data?.notifications || []).slice(0, 5).map((n: any) => (
              <div key={n.id} className={`p-3 rounded-lg text-sm border ${n.read ? "bg-card border-border opacity-70" : "bg-secondary/60 border-border"}`}>
                <div className="font-medium text-xs">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</div>
              </div>
            ))}
            {(data?.notifications || []).length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-12">No notifications</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
