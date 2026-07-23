"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, RefreshCw, Brain, Database, CheckCircle2, Activity, Layers, GitBranch } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AdminRetrain() {
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const res = await apiFetch("/api/ml");
      setData(res);
    } catch {} finally { setLoading(false); }
  }

  async function retrain() {
    setRetraining(true);
    try {
      const res = await apiFetch("/api/admin/retrain", { method: "POST" });
      toast({ title: "Model retrained!", description: `Accuracy: ${res.metrics.accuracy}%` });
      await load();
    } catch (err: any) {
      toast({ title: "Retraining failed", description: err.message, variant: "destructive" });
    } finally { setRetraining(false); }
  }

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  const metrics = data?.metrics;
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Machine Learning Model</h2>
          <p className="text-sm text-muted-foreground">Decision Tree Classifier (CART)</p>
        </div>
        <Button onClick={retrain} disabled={retraining} className="bg-primary text-primary-foreground hover:bg-primary/90">
          {retraining ? (
            <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Retraining...</>
          ) : (
            <><Brain className="w-4 h-4 mr-2" /> Retrain Model</>
          )}
        </Button>
      </div>

      {/* Retrain card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-strong border-border card-shadow-lg overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Cpu className="h-12 w-12" />
                </div>
                {retraining && (
                  <div className="absolute inset-0 rounded-2xl border-4 border-border border-t-primary animate-spin" />
                )}
              </div>
              <div className="flex-1 text-center md:text-left">
                <Badge variant="secondary" className="mb-2">v{meta?.version || 1}</Badge>
                <h3 className="text-xl font-bold text-foreground">Decision Tree Classifier</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Trained on {meta?.samples || data?.datasetCount || 0} samples · 80/20 train-test split · Gini impurity
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Last trained: {meta ? new Date(meta.trainedAt).toLocaleString() : "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Metrics */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Accuracy", value: metrics.accuracy, icon: CheckCircle2, desc: "Overall correctness" },
            { label: "Precision", value: metrics.precision, icon: Activity, desc: "True positive rate" },
            { label: "Recall", value: metrics.recall, icon: Brain, desc: "Sensitivity" },
            { label: "F1 Score", value: metrics.f1Score, icon: Layers, desc: "Harmonic mean" },
          ].map((m, i) => (
            <motion.div key={m.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="glass border-border card-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <m.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-foreground">{m.value}%</div>
                  <div className="text-xs text-muted-foreground mt-1">{m.label}</div>
                  <Progress value={m.value} className="h-1.5 mt-2" />
                  <div className="text-xs text-muted-foreground/70 mt-1">{m.desc}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Features */}
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" /> Model Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {(data?.features || []).map((f: string, i: number) => (
                <div key={f} className="flex items-center gap-2 p-2 rounded-lg glass border-border">
                  <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{i + 1}</div>
                  <span className="text-sm font-mono">{f}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Labels */}
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-primary" /> Predicted Labels ({data?.labels?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-60 overflow-y-auto space-y-1.5">
              {(data?.labels || []).map((l: string) => (
                <div key={l} className="p-2 rounded-lg glass border-border text-sm flex items-center gap-2">
                  <Database className="w-3 h-3 text-primary" />
                  {l}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confusion Matrix */}
      {metrics?.confusionMatrix && Object.keys(metrics.confusionMatrix).length > 0 && (
        <Card className="glass border-border card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Confusion Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="text-xs">
                <thead>
                  <tr>
                    <th className="p-2"></th>
                    {Object.keys(metrics.confusionMatrix).map((k) => (
                      <th key={k} className="p-2 text-muted-foreground font-medium" title={k}>{k.slice(0, 12)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(metrics.confusionMatrix).map(([actual, preds]: [string, any]) => (
                    <tr key={actual}>
                      <td className="p-2 text-muted-foreground font-medium" title={actual}>{actual.slice(0, 12)}</td>
                      {Object.entries(preds).map(([pred, cnt]: [string, any]) => (
                        <td key={pred} className={`p-2 text-center font-mono ${actual === pred ? "bg-primary/20 text-primary font-semibold" : cnt > 0 ? "bg-primary/5 text-muted-foreground" : "text-muted-foreground"}`}>
                          {cnt || 0}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
