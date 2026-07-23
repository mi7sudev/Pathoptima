"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, GraduationCap, Brain, Database, TrendingUp, FileText, Activity, Cpu, Award, ArrowRight, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Area, AreaChart,
} from "recharts";

const CHART_COLORS = ["#95271D", "#C44521", "#E89B3C", "#B98A2E", "#6B4A2B", "#D4A537", "#B33B2A"];

const TOOLTIP_STYLE = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
};

export function AdminDashboard() {
  const navigate = useRouterStore((s) => s.navigate);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/admin/analytics");
        setData(res);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="h-28 animate-pulse bg-muted/30 rounded-xl" />)}</div>;

  const t = data?.totals;
  const mlAccuracy = data?.latestModel?.accuracy || 0;
  const avgGWA = t?.avgGWA ? Number(t.avgGWA).toFixed(2) : "—";

  // Stat tiles with semantic tones — proper university-system discipline
  const stats = [
    { label: "Total Users", value: t?.users || 0, icon: Users, tone: "primary", sub: `${t?.recentUsers || 0} new this week` },
    { label: "Students", value: t?.students || 0, icon: GraduationCap, tone: "primary", sub: `${t?.admins || 0} staff accounts` },
    { label: "Recommendations", value: t?.recommendations || 0, icon: Brain, tone: "info", sub: "Generated to date" },
    { label: "Dataset Records", value: t?.dataset || 0, icon: Database, tone: "neutral", sub: "Training samples" },
    { label: "Survey Responses", value: t?.surveys || 0, icon: FileText, tone: "neutral", sub: "Submitted" },
    { label: "Average GWA", value: avgGWA, icon: TrendingUp, tone: avgGWA !== "—" && Number(avgGWA) >= 88 ? "success" : "info", sub: "Across all students" },
    { label: "Model Accuracy", value: `${mlAccuracy}%`, icon: Cpu, tone: mlAccuracy >= 85 ? "success" : "warning", sub: `Model v${data?.latestModel?.version || 1}` },
    { label: "Programs", value: t?.programs || 0, icon: Award, tone: "neutral", sub: "In catalog" },
  ] as const;

  const trackData = (data?.trackStats || []).map((s: any) => ({ name: s.track, value: s._count }));
  const programData = (data?.programDistribution || []).map((s: any) => ({ name: s.recommendedProgram, value: s._count }));
  const datasetTrackData = (data?.datasetTrackDist || []).map((s: any) => ({ name: s.track, value: s._count }));
  const growthData = data?.growthByDay || [];

  const tileToneClass = (tone: string) => {
    switch (tone) {
      case "success": return "icon-tile-success";
      case "warning": return "icon-tile-warning";
      case "info": return "icon-tile-info";
      default: return "icon-tile";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-border card-shadow-lg overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <span className="eyebrow">Overview</span>
                <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight mt-1.5 mb-1 text-foreground">Guidance Office Overview</h2>
                <p className="text-muted-foreground text-sm">Monitor cohort activity, recommendation trends, and model performance.</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button onClick={() => navigate("admin-retrain")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Cpu className="w-4 h-4 mr-2" /> Retrain Model
                </Button>
                <Button variant="outline" onClick={() => navigate("admin-reports")} className="border-border bg-card hover:bg-secondary">
                  <FileText className="w-4 h-4 mr-2" /> Reports
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Card className="glass border-border card-shadow stat-tile h-full">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground tracking-wide">{s.label}</span>
                  <span className={`icon-tile h-8 w-8 ${tileToneClass(s.tone)}`}>
                    <s.icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="stat-value text-[1.6rem] leading-none">{s.value}</div>
                <div className="text-[0.75rem] text-muted-foreground mt-1.5">{s.sub}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Users className="w-4 h-4 text-primary" /> Students per Track
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Cohort distribution across SHS tracks</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={trackData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45} paddingAngle={2} label={(e) => `${e.name}: ${e.value}`}>
                  {trackData.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="var(--card)" strokeWidth={2} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <TrendingUp className="w-4 h-4 text-primary" /> User Growth
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">New registrations, last 14 days</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#95271D" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#95271D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickFormatter={(d) => d.slice(5)} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="students" stroke="#95271D" fill="url(#g1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Brain className="w-4 h-4 text-primary" /> Most Recommended Programs
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Top programs suggested to students</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={programData} layout="vertical" margin={{ left: 20, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} width={110} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(149,39,29,0.06)" }} />
                <Bar dataKey="value" fill="#95271D" radius={[0, 4, 4, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Database className="w-4 h-4 text-primary" /> Dataset Distribution by Track
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Training records per SHS track</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={datasetTrackData} margin={{ left: 0, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(149,39,29,0.06)" }} />
                <Bar dataKey="value" fill="#C44521" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ML Model card */}
      {data?.latestModel && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
                <Cpu className="w-4 h-4 text-primary" /> Prediction Model Status
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Current model performance metrics</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("admin-retrain")} className="text-muted-foreground hover:text-foreground">
              Manage <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Accuracy", value: data.latestModel.accuracy },
                { label: "Precision", value: data.latestModel.precision },
                { label: "Recall", value: data.latestModel.recall },
                { label: "F1 Score", value: data.latestModel.f1Score },
              ].map((m) => {
                const tone = m.value >= 85 ? "success" : m.value >= 70 ? "warning" : "danger";
                return (
                  <div key={m.label} className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-muted-foreground">{m.label}</span>
                      <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold status-${tone}`}>
                        {m.value >= 85 ? "Healthy" : m.value >= 70 ? "Fair" : "Poor"}
                      </span>
                    </div>
                    <div className="stat-value text-2xl">{m.value}%</div>
                    <Progress value={m.value} className="h-1 mt-2.5" />
                  </div>
                );
              })}
            </div>
            <div className="mt-4 text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
              <Badge variant="secondary" className="font-mono">v{data.latestModel.version}</Badge>
              <span className="inline-flex items-center gap-1"><Database className="w-3 h-3" /> Trained on {data.latestModel.samples} samples</span>
              <span className="text-border">·</span>
              <span className="inline-flex items-center gap-1"><CalendarDays className="w-3 h-3" /> {new Date(data.latestModel.trainedAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Survey analytics */}
      {data?.surveyAnalytics && Object.keys(data.surveyAnalytics).length > 0 && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 tracking-tight">
              <Activity className="w-4 h-4 text-primary" /> Survey Analytics
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Student feedback response distribution</p>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(data.surveyAnalytics).map(([cat, counts]: [string, any]) => {
                const total = Object.values(counts).reduce((a: number, b: any) => a + b, 0);
                return (
                  <div key={cat} className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <h4 className="text-sm font-semibold mb-3 text-foreground">{cat}</h4>
                    <div className="space-y-2">
                      {Object.entries(counts).map(([ans, cnt]: [string, any]) => (
                        <div key={ans} className="flex items-center gap-2.5 text-xs">
                          <span className="w-28 text-muted-foreground shrink-0">{ans}</span>
                          <div className="flex-1 h-2 bg-muted/50 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${(cnt / total) * 100}%` }} />
                          </div>
                          <span className="w-8 text-right font-semibold tabular-nums">{cnt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
