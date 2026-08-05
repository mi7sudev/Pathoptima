"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users, GraduationCap, Brain, Database, TrendingUp, FileText, Activity,
  Cpu, Award, ArrowRight, CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-lg bg-card border border-border animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 rounded-lg bg-card border border-border animate-pulse" />)}
        </div>
      </div>
    );
  }

  const t = data?.totals;
  const mlAccuracy = data?.latestModel?.accuracy || 0;
  const avgGWA = t?.avgGWA ? Number(t.avgGWA).toFixed(2) : "—";

  const stats = [
    { label: "Total Users", value: t?.users || 0, icon: Users, tone: "neutral", sub: `${t?.recentUsers || 0} new this week` },
    { label: "Students", value: t?.students || 0, icon: GraduationCap, tone: "neutral", sub: `${t?.admins || 0} staff accounts` },
    { label: "Recommendations", value: t?.recommendations || 0, icon: Brain, tone: "neutral", sub: "Generated to date" },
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

  return (
    <div className="space-y-8">
      {/* Welcome / registrar-style header panel */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-label="Overview">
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
                  Guidance Office Overview
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  Monitor cohort activity, recommendation trends, and model performance across the institution.
                </p>
                <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {t?.students != null && (
                    <div className="flex items-center gap-2">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">Students</dt>
                      <dd className="font-display font-semibold text-foreground">{t.students}</dd>
                    </div>
                  )}
                  {t?.recommendations != null && (
                    <div className="flex items-center gap-2">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">Recommendations</dt>
                      <dd className="font-display font-semibold text-foreground">{t.recommendations}</dd>
                    </div>
                  )}
                  {mlAccuracy > 0 && (
                    <div className="flex items-center gap-2">
                      <dt className="text-muted-foreground text-xs uppercase tracking-wide">Model</dt>
                      <dd className="font-display font-semibold text-foreground">{mlAccuracy}%</dd>
                      <dd className={`inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold ${mlAccuracy >= 85 ? "status-success" : "status-warning"}`}>
                        {mlAccuracy >= 85 ? "Healthy" : "Fair"}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button onClick={() => navigate("admin-retrain")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Cpu className="w-4 h-4 mr-2" /> Retrain Model
                </Button>
                <Button variant="outline" onClick={() => navigate("admin-reports")} className="border-border bg-card hover:bg-secondary">
                  <FileText className="w-4 h-4 mr-2" /> Reports
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats grid — registrar table style */}
      <section aria-label="System at a glance">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">At a Glance</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">System Metrics</h3>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
            {stats.map((s, i) => {
              const tone = s.tone;
              const dotClass = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : tone === "info" ? "bg-info" : "bg-muted-foreground/50";
              return (
                <div key={i} className="px-5 py-4">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${dotClass}`} />
                    <span className="eyebrow text-[0.625rem]">{s.label}</span>
                  </div>
                  <div className="font-display text-2xl font-semibold text-foreground leading-none">{s.value}</div>
                  <div className="text-[0.6875rem] text-muted-foreground mt-1.5">{s.sub}</div>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section aria-label="Students per track">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Students per Track</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Cohort distribution across SHS tracks</p>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={trackData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45} paddingAngle={2} label={(e) => `${e.name}: ${e.value}`}>
                    {trackData.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="var(--card)" strokeWidth={2} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section aria-label="User growth">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">User Growth</h3>
              <p className="text-xs text-muted-foreground mt-0.5">New registrations, last 14 days</p>
            </div>
            <div className="p-5">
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
            </div>
          </div>
        </section>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section aria-label="Most recommended programs">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Most Recommended Programs</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Top programs suggested to students</p>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={programData} layout="vertical" margin={{ left: 20, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} width={110} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(149,39,29,0.06)" }} />
                  <Bar dataKey="value" fill="#95271D" radius={[0, 4, 4, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section aria-label="Dataset distribution by track">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Dataset Distribution by Track</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Training records per SHS track</p>
            </div>
            <div className="p-5">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={datasetTrackData} margin={{ left: 0, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(149,39,29,0.06)" }} />
                  <Bar dataKey="value" fill="#C44521" radius={[4, 4, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* ML Model status */}
      {data?.latestModel && (
        <section aria-label="Prediction model status">
          <div className="bg-card border border-border rounded-lg">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-foreground">Prediction Model Status</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Current model performance metrics</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate("admin-retrain")} className="text-muted-foreground hover:text-foreground">
                Manage <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Accuracy", value: data.latestModel.accuracy },
                  { label: "Precision", value: data.latestModel.precision },
                  { label: "Recall", value: data.latestModel.recall },
                  { label: "F1 Score", value: data.latestModel.f1Score },
                ].map((m) => {
                  const tone = m.value >= 85 ? "success" : m.value >= 70 ? "warning" : "danger";
                  return (
                    <div key={m.label} className="p-4 rounded-lg bg-secondary/40 border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="eyebrow text-[0.625rem]">{m.label}</span>
                        <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold status-${tone}`}>
                          {m.value >= 85 ? "Healthy" : m.value >= 70 ? "Fair" : "Poor"}
                        </span>
                      </div>
                      <div className="font-display text-2xl font-semibold text-foreground leading-none">{m.value}%</div>
                      <Progress value={m.value} className="h-1 mt-2.5" />
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-mono text-[0.65rem]">v{data.latestModel.version}</span>
                <span className="inline-flex items-center gap-1"><Database className="w-3 h-3" /> Trained on {data.latestModel.samples} samples</span>
                <span className="text-border">·</span>
                <span className="inline-flex items-center gap-1"><CalendarDays className="w-3 h-3" /> {new Date(data.latestModel.trainedAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Survey analytics */}
      {data?.surveyAnalytics && Object.keys(data.surveyAnalytics).length > 0 && (
        <section aria-label="Survey analytics">
          <div className="bg-card border border-border rounded-lg">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Survey Analytics</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Student feedback response distribution</p>
            </div>
            <div className="p-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.entries(data.surveyAnalytics).map(([cat, counts]: [string, any]) => {
                  const total = Object.values(counts).reduce((a: number, b: any) => a + b, 0);
                  return (
                    <div key={cat} className="p-4 rounded-lg bg-secondary/40 border border-border">
                      <h4 className="font-display text-sm font-semibold mb-3 text-foreground">{cat}</h4>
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
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
