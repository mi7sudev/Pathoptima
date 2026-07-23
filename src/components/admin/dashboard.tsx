"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, GraduationCap, Brain, Database, TrendingUp, FileText, Activity, Cpu, Award, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart,
} from "recharts";

const CHART_COLORS = ["#95271D", "#C44521", "#E89B3C", "#B98A2E", "#6B4A2B", "#D4A537", "#B33B2A"];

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
  const stats = [
    { label: "Total Users", value: t?.users || 0, icon: Users, sub: `${t?.recentUsers || 0} new (7d)` },
    { label: "Students", value: t?.students || 0, icon: GraduationCap, sub: `${t?.admins || 0} admins` },
    { label: "Recommendations", value: t?.recommendations || 0, icon: Brain, sub: "Generated" },
    { label: "Dataset Records", value: t?.dataset || 0, icon: Database, sub: "Training data" },
    { label: "Surveys", value: t?.surveys || 0, icon: FileText, sub: "Responses" },
    { label: "Avg GWA", value: t?.avgGWA || 0, icon: TrendingUp, sub: "All students" },
    { label: "ML Accuracy", value: `${data?.latestModel?.accuracy || 0}%`, icon: Cpu, sub: `v${data?.latestModel?.version || 1}` },
    { label: "Programs", value: t?.programs || 0, icon: Award, sub: "Available" },
  ];

  const trackData = (data?.trackStats || []).map((s: any) => ({ name: s.track, value: s._count }));
  const programData = (data?.programDistribution || []).map((s: any) => ({ name: s.recommendedProgram, value: s._count }));
  const datasetTrackData = (data?.datasetTrackDist || []).map((s: any) => ({ name: s.track, value: s._count }));
  const growthData = data?.growthByDay || [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-border card-shadow-lg overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="eyebrow">Overview</span>
                <h2 className="text-2xl sm:text-3xl font-bold mt-1 mb-1 text-foreground">System Overview</h2>
                <p className="text-muted-foreground text-sm">Monitor and manage the PathOptima recommendation system</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button onClick={() => navigate("admin-retrain")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Cpu className="w-4 h-4 mr-2" /> Retrain Model
                </Button>
                <Button variant="outline" onClick={() => navigate("admin-reports")}>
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
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="glass border-border card-shadow transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
                <div className="text-xs text-muted-foreground/70 mt-1">{s.sub}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Students per Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={trackData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => `${e.name}: ${e.value}`}>
                  {trackData.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> User Growth (14 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#95271D" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#95271D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip />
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
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" /> Most Recommended Programs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={programData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#95271D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" /> Dataset Distribution by Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={datasetTrackData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,92,68,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#C44521" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ML Model card */}
      {data?.latestModel && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="w-4 h-4 text-primary" /> ML Model Status
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("admin-retrain")}>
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
              ].map((m) => (
                <div key={m.label} className="p-3 rounded-lg glass border-border">
                  <div className="text-xs text-muted-foreground">{m.label}</div>
                  <div className="text-2xl font-bold text-foreground">{m.value}%</div>
                  <Progress value={m.value} className="h-1 mt-2" />
                </div>
              ))}
            </div>
            <div className="mt-3 text-xs text-muted-foreground flex items-center gap-3">
              <Badge variant="secondary">v{data.latestModel.version}</Badge>
              <span>Trained on {data.latestModel.samples} samples</span>
              <span>·</span>
              <span>{new Date(data.latestModel.trainedAt).toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Survey analytics */}
      {data?.surveyAnalytics && Object.keys(data.surveyAnalytics).length > 0 && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Survey Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(data.surveyAnalytics).map(([cat, counts]: [string, any]) => {
                const total = Object.values(counts).reduce((a: number, b: any) => a + b, 0);
                return (
                  <div key={cat} className="p-3 rounded-lg glass border-border">
                    <h4 className="text-sm font-semibold mb-2 text-foreground">{cat}</h4>
                    <div className="space-y-1.5">
                      {Object.entries(counts).map(([ans, cnt]: [string, any]) => (
                        <div key={ans} className="flex items-center gap-2 text-xs">
                          <span className="w-28 text-muted-foreground">{ans}</span>
                          <div className="flex-1 h-2 bg-muted/40 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${(cnt / total) * 100}%` }} />
                          </div>
                          <span className="w-6 text-right font-medium">{cnt}</span>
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
