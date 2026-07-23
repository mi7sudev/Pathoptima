"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, FileText, Brain, TrendingUp, Award, BookOpen, Bell, Sparkles, ArrowRight, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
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

  // Subject data for radar chart
  const subjectData = academic
    ? [
        { subject: "English", value: academic.english || 0 },
        { subject: "Math", value: academic.math || 0 },
        { subject: "Science", value: academic.science || 0 },
        { subject: "Filipino", value: academic.filipino || 0 },
        { subject: "ICT", value: academic.ict || 0 },
        { subject: "Specialized", value: academic.specializedSubjects || 0 },
      ]
    : [];

  const stats = [
    { label: "Profile Completion", value: `${completion}%`, icon: Award, color: "from-violet-500 to-purple-600" },
    { label: "Recommendations", value: data?.recommendations?.length || 0, icon: Brain, color: "from-blue-500 to-indigo-600" },
    { label: "Transcript Status", value: "Ready", icon: FileText, color: "from-emerald-500 to-teal-600" },
    { label: "Notifications", value: data?.unread || 0, icon: Bell, color: "from-pink-500 to-rose-600" },
  ];

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glass border-white/30">
            <CardContent className="p-6 h-32 animate-pulse bg-muted/30" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-purple-200/40 card-shadow-lg overflow-hidden relative">
          <div className="absolute inset-0 gradient-bg opacity-40" />
          <CardContent className="p-6 sm:p-8 relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <Badge className="mb-2 glass border-purple-300/40 text-purple-700 dark:text-purple-300">
                  <Sparkles className="w-3 h-3 mr-1" /> Student Dashboard
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold mb-1">
                  Welcome back, <span className="gradient-text">{user?.fullname?.split(" ")[0]}</span>!
                </h2>
                <p className="text-muted-foreground text-sm">
                  {profile?.track ? `${profile.track} Track` : "Track not set yet"} · {profile?.school || "School not specified"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => navigate("student-recommendations")} className="gradient-primary text-white hover:opacity-90">
                  <Brain className="w-4 h-4 mr-2" /> Get Recommendation
                </Button>
                <Button variant="outline" onClick={() => navigate("student-survey")} className="glass border-purple-300/40">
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
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass border-white/30 card-shadow hover:card-shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </div>
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile completion */}
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-500" /> Profile Completion
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-semibold">{completion}%</span>
              </div>
              <Progress value={completion} className="h-2" />
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Profile Info</span>
                {profile ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-amber-500" />}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Academic Record</span>
                {academic ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-amber-500" />}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Transcript</span>
                <AlertCircle className="w-4 h-4 text-amber-500" />
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full glass border-purple-300/40" onClick={() => navigate("student-profile")}>
              Complete Profile <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>

        {/* Academic summary chart */}
        <Card className="glass border-white/30 card-shadow lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-500" /> Academic Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subjectData.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={subjectData}>
                    <PolarGrid stroke="rgba(139,92,246,0.2)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "currentColor" }} className="text-muted-foreground" />
                    <PolarRadiusAxis domain={[60, 100]} tick={{ fontSize: 9 }} />
                    <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {subjectData.map((s) => (
                    <div key={s.subject} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{s.subject}</span>
                      <span className="font-semibold">{s.value}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-border/60">
                    <span className="text-muted-foreground">GWA</span>
                    <span className="font-bold gradient-text">{profile?.gwa || "—"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <BookOpen className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No academic records yet</p>
                <Button variant="outline" size="sm" onClick={() => navigate("student-academic")} className="glass border-purple-300/40">
                  Enter Grades
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent recommendations + Notifications */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="glass border-white/30 card-shadow lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-500" /> Recent Recommendations
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("student-history")}>
              View All <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {recentRecs.length > 0 ? (
              recentRecs.map((rec: any) => (
                <div key={rec.id} className="flex items-center justify-between p-3 rounded-lg glass border-white/20 hover:border-purple-300/40 transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{rec.recommendedProgram}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(rec.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Badge className="gradient-primary text-white shrink-0">{rec.confidence}%</Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-10">
                <Brain className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No recommendations yet</p>
                <Button size="sm" onClick={() => navigate("student-recommendations")} className="gradient-primary text-white">
                  Generate First Recommendation
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="w-4 h-4 text-purple-500" /> Notifications
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("student-notifications")}>
              <ArrowRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto">
            {(data?.notifications || []).slice(0, 5).map((n: any) => (
              <div key={n.id} className={`p-3 rounded-lg text-sm ${n.read ? "glass border-white/10" : "glass border-purple-300/40 bg-purple-50/40 dark:bg-purple-950/20"}`}>
                <div className="font-medium text-xs">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</div>
              </div>
            ))}
            {(data?.notifications || []).length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">No notifications</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
