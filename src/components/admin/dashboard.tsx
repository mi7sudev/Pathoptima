"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, GraduationCap, Brain, Database, TrendingUp, FileText, Activity, Cpu, Award, Sparkles, ArrowRight } from "lucide-react";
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

const PIE_COLORS = ["#8b5cf6", "#3b82f6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4", "#a855f7"];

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
    { label: "Total Users", value: t?.users || 0, icon: Users, color: "from-violet-500 to-purple-600", sub: `${t?.recentUsers || 0} new (7d)` },
    { label: "Students", value: t?.students || 0, icon: GraduationCap, color: "from-blue-500 to-indigo-600", sub: `${t?.admins || 0} admins` },
    { label: "Recommendations", value: t?.recommendations || 0, icon: Brain, color: "from-pink-500 to-rose-600", sub: "Generated" },
    { label: "Dataset Records", value: t?.dataset || 0, icon: Database, color: "from-emerald-500 to-teal-600", sub: "Training data" },
    { label: "Surveys", value: t?.surveys || 0, icon: FileText, color: "from-amber-500 to-orange-600", sub: "Responses" },
    { label: "Avg GWA", value: t?.avgGWA || 0, icon: TrendingUp, color: "from-cyan-500 to-blue-600", sub: "All students" },
    { label: "ML Accuracy", value: `${data?.latestModel?.accuracy || 0}%`, icon: Cpu, color: "from-fuchsia-500 to-purple-600", sub: `v${data?.latestModel?.version || 1}` },
    { label: "Programs", value: t?.programs || 0, icon: Award, color: "from-indigo-500 to-violet-600", sub: "Available" },
  ];

  const trackData = (data?.trackStats || []).map((s: any) => ({ name: s.track, value: s._count }));
  const programData = (data?.programDistribution || []).map((s: any) => ({ name: s.recommendedProgram, value: s._count }));
  const datasetTrackData = (data?.datasetTrackDist || []).map((s: any) => ({ name: s.track, value: s._count }));
  const growthData = data?.growthByDay || [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-purple-300/40 card-shadow-lg overflow-hidden relative">
          <div className="absolute inset-0 gradient-bg opacity-30" />
          <CardContent className="p-6 sm:p-8 relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <Badge className="mb-2 glass border-purple-300/40 text-purple-700 dark:text-purple-300">
                  <Sparkles className="w-3 h-3 mr-1" /> Administrator Dashboard
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold mb-1">System Overview</h2>
                <p className="text-muted-foreground text-sm">Monitor and manage the PathOptima recommendation system</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button onClick={() => navigate("admin-retrain")} className="gradient-primary text-white hover:opacity-90">
                  <Cpu className="w-4 h-4 mr-2" /> Retrain AI
                </Button>
                <Button variant="outline" onClick={() => navigate("admin-reports")} className="glass border-purple-300/40">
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
            <Card className="glass border-white/30 card-shadow hover:card-shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                    <s.icon className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
                <div className="text-xs text-muted-foreground/70 mt-1">{s.sub}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" /> Students per Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={trackData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => `${e.name}: ${e.value}`}>
                  {trackData.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-500" /> User Growth (14 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="students" stroke="#8b5cf6" fill="url(#g1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-500" /> Most Recommended Programs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={programData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.15)" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-500" /> Dataset Distribution by Track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={datasetTrackData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ML Model card */}
      {data?.latestModel && (
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-500" /> ML Model Status
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("admin-retrain")}>
              Manage <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Accuracy", value: data.latestModel.accuracy, color: "text-emerald-600" },
                { label: "Precision", value: data.latestModel.precision, color: "text-blue-600" },
                { label: "Recall", value: data.latestModel.recall, color: "text-purple-600" },
                { label: "F1 Score", value: data.latestModel.f1Score, color: "text-pink-600" },
              ].map((m) => (
                <div key={m.label} className="p-3 rounded-lg glass border-white/20">
                  <div className="text-xs text-muted-foreground">{m.label}</div>
                  <div className={`text-2xl font-bold ${m.color}`}>{m.value}%</div>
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
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" /> Survey Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(data.surveyAnalytics).map(([cat, counts]: [string, any]) => {
                const total = Object.values(counts).reduce((a: number, b: any) => a + b, 0);
                return (
                  <div key={cat} className="p-3 rounded-lg glass border-white/20">
                    <h4 className="text-sm font-semibold mb-2">{cat}</h4>
                    <div className="space-y-1.5">
                      {Object.entries(counts).map(([ans, cnt]: [string, any]) => (
                        <div key={ans} className="flex items-center gap-2 text-xs">
                          <span className="w-28 text-muted-foreground">{ans}</span>
                          <div className="flex-1 h-2 bg-muted/40 rounded-full overflow-hidden">
                            <div className="h-full gradient-primary" style={{ width: `${(cnt / total) * 100}%` }} />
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
