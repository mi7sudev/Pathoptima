"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, RefreshCw, Brain, Database, CheckCircle2, Activity, Layers, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-lg bg-card border border-border animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-lg bg-card border border-border animate-pulse" />)}
        </div>
      </div>
    );
  }

  const metrics = data?.metrics;
  const meta = data?.meta;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-label="Prediction model">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Catalog · Prediction Model</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              v{meta?.version || 1}
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <span className="icon-tile h-14 w-14 rounded-md shrink-0">
                  <Cpu className="h-7 w-7" />
                </span>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                    Machine Learning Model
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1.5">
                    Decision Tree Classifier (CART) · 80/20 train-test split · Gini impurity
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Trained on {meta?.samples || data?.datasetCount || 0} samples · Last trained {meta ? new Date(meta.trainedAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }) : "Never"}
                  </p>
                </div>
              </div>
              <Button onClick={retrain} disabled={retraining} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
                {retraining ? (
                  <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Retraining...</>
                ) : (
                  <><Brain className="w-4 h-4 mr-2" /> Retrain Model</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Metrics */}
      {metrics && (
        <section aria-label="Model performance">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="eyebrow">At a Glance</span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Performance Metrics</h3>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <dl className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
              {[
                { label: "Accuracy", value: metrics.accuracy, icon: CheckCircle2, desc: "Overall correctness" },
                { label: "Precision", value: metrics.precision, icon: Activity, desc: "True positive rate" },
                { label: "Recall", value: metrics.recall, icon: Brain, desc: "Sensitivity" },
                { label: "F1 Score", value: metrics.f1Score, icon: Layers, desc: "Harmonic mean" },
              ].map((m, i) => {
                const tone = m.value >= 85 ? "success" : m.value >= 70 ? "warning" : "danger";
                const dotClass = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-destructive";
                return (
                  <div key={i} className="px-5 py-4">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${dotClass}`} />
                      <span className="eyebrow text-[0.625rem]">{m.label}</span>
                    </div>
                    <div className="font-display text-2xl font-semibold text-foreground leading-none">{m.value}%</div>
                    <Progress value={m.value} className="h-1 mt-2.5" />
                    <div className="text-[0.6875rem] text-muted-foreground mt-1.5">{m.desc}</div>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>
      )}

      {/* Features + Labels */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section aria-label="Model features">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Model Features</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Input variables used for prediction</p>
            </div>
            <div className="p-5">
              <ul className="grid grid-cols-2 gap-2">
                {(data?.features || []).map((f: string, i: number) => (
                  <li key={f} className="flex items-center gap-2 p-2 rounded-md bg-secondary/40 border border-border">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-primary/10 text-primary text-[0.625rem] font-bold">{i + 1}</span>
                    <span className="text-xs font-mono text-foreground">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-label="Predicted labels">
          <div className="bg-card border border-border rounded-lg h-full">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Predicted Labels ({data?.labels?.length || 0})</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Programs the model can recommend</p>
            </div>
            <div className="p-5">
              <div className="max-h-72 overflow-y-auto space-y-1.5">
                {(data?.labels || []).map((l: string) => (
                  <div key={l} className="flex items-center gap-2 p-2 rounded-md bg-secondary/40 border border-border text-xs">
                    <Database className="w-3 h-3 text-primary shrink-0" />
                    <span className="text-foreground truncate">{l}</span>
                  </div>
                ))}
                {(data?.labels || []).length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-8">No labels trained yet</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Confusion Matrix */}
      {metrics?.confusionMatrix && Object.keys(metrics.confusionMatrix).length > 0 && (
        <section aria-label="Confusion matrix">
          <div className="bg-card border border-border rounded-lg">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-display text-base font-semibold text-foreground">Confusion Matrix</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Prediction accuracy per program (rows = actual, columns = predicted)</p>
            </div>
            <div className="p-5">
              <div className="overflow-x-auto">
                <table className="text-xs">
                  <thead>
                    <tr>
                      <th className="p-2"></th>
                      {Object.keys(metrics.confusionMatrix).map((k) => (
                        <th key={k} className="p-2 text-muted-foreground font-medium text-left" title={k}>{k.slice(0, 12)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(metrics.confusionMatrix).map(([actual, preds]: [string, any]) => (
                      <tr key={actual}>
                        <td className="p-2 text-muted-foreground font-medium" title={actual}>{actual.slice(0, 12)}</td>
                        {Object.entries(preds).map(([pred, cnt]: [string, any]) => (
                          <td key={pred} className={`p-2 text-center font-mono ${actual === pred ? "bg-primary/15 text-primary font-semibold" : cnt > 0 ? "bg-secondary text-muted-foreground" : "text-muted-foreground"}`}>
                            {cnt || 0}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
