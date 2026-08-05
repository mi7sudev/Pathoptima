"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Download, ChevronRight, GitBranch, AlertTriangle, ScrollText, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRouterStore } from "@/lib/stores/router-store";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";
import { RecommendationResultView } from "@/components/student/recommendation-result-view";

export function StudentHistory() {
  const navigate = useRouterStore((s) => s.navigate);
  const { toast } = useToast();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/recommendations/history");
        setRecommendations(res.recommendations);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  function downloadReport(rec: any) {
    // Prefer the full-fidelity fullData object if available
    const full = rec.fullData || rec;
    const report = `
PATHOPTIMA - RECOMMENDATION REPORT
===================================
Date: ${new Date(rec.createdAt).toLocaleString()}

RECOMMENDED PROGRAM: ${full.recommendedProgram || full.program}
CONFIDENCE: ${full.confidence}%
TRACK: ${full.matchingTrack}

EXPLANATION:
${full.explanation}

STRENGTHS:
${(full.strengths || []).map((s: string) => `  • ${s}`).join("\n")}

${(full.weaknesses || []).length ? `AREAS FOR IMPROVEMENT:\n${(full.weaknesses || []).map((s: string) => `  • ${s}`).join("\n")}\n` : ""}
TOP PROGRAMS:
${(full.topPrograms || []).map((p: any, i: number) => `  ${i + 1}. ${p.program} - ${p.confidence}%`).join("\n")}

DECISION PATH:
${(full.decisionPath || []).map((p: string, i: number) => `  ${i + 1}. ${p}`).join("\n")}

CAREERS:
${(full.careers || []).map((c: string) => `  • ${c}`).join("\n")}
`;
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pathoptima-${rec.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report downloaded" });
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-80 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Page header */}
      <header>
        <span className="eyebrow">Guidance</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Recommendation History
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          A complete record of every guidance session. Each entry captures the recommended program, confidence score, and CHED-aligned strengths identified at the time of generation.
        </p>
        <div className="hairline mt-4" />
      </header>

      {recommendations.length > 0 ? (
        <section aria-label="Recommendation records">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="eyebrow">Records on File</span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Guidance Sessions</h3>
            </div>
            <span className="text-xs text-muted-foreground hidden sm:block">
              {recommendations.length} recommendation{recommendations.length === 1 ? "" : "s"} generated to date
            </span>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/40 border-b border-border">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold">Date</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold">Recommended Program</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold hidden md:table-cell">Track</th>
                    <th scope="col" className="px-5 py-2.5 text-right eyebrow text-[0.625rem] font-semibold">Confidence</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold hidden lg:table-cell">Strengths</th>
                    <th scope="col" className="px-5 py-2.5 text-right eyebrow text-[0.625rem] font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recommendations.map((rec) => {
                    const conf = Number(rec.confidence);
                    const confTone = conf >= 80 ? "status-success" : conf >= 60 ? "status-info" : "status-warning";
                    const confLabel = conf >= 80 ? "Strong" : conf >= 60 ? "Good" : "Developing";
                    return (
                      <tr key={rec.id} className="hover:bg-secondary/40 transition-colors align-top">
                        <td className="px-5 py-3.5">
                          <div className="text-sm text-foreground">
                            {new Date(rec.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                          </div>
                          <div className="text-[0.625rem] text-muted-foreground mt-0.5">
                            {new Date(rec.createdAt).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="icon-tile h-8 w-8 rounded-md shrink-0">
                              <GraduationCap className="h-4 w-4" />
                            </span>
                            <span className="font-medium text-foreground">{rec.recommendedProgram}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell">
                          <Badge variant="outline" className="status-neutral text-[0.625rem]">{rec.matchingTrack}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="stat-value text-lg leading-none">{rec.confidence}%</div>
                          <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold mt-1.5 ${confTone}`}>
                            {confLabel}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1.5">
                            {rec.strengths.slice(0, 2).map((s: string) => (
                              <Badge key={s} variant="outline" className="status-neutral text-[0.625rem]">{s}</Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => setSelected(rec)} className="border-border bg-card hover:bg-secondary h-8">
                                  Details <ChevronRight className="w-3 h-3 ml-1" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[90vh] glass-strong border-border p-0 overflow-hidden">
                                <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
                                  <DialogTitle className="flex items-center gap-2.5 flex-wrap">
                                    <span className="icon-tile h-8 w-8 rounded-md shrink-0">
                                      <ScrollText className="h-4 w-4" />
                                    </span>
                                    <span className="font-display font-semibold text-foreground">{selected?.recommendedProgram}</span>
                                    {selected && (
                                      <span className="text-xs text-muted-foreground font-normal flex items-center gap-1.5 ml-auto">
                                        <Clock className="w-3 h-3" />
                                        {new Date(selected.createdAt).toLocaleString()}
                                      </span>
                                    )}
                                  </DialogTitle>
                                </DialogHeader>
                                {selected && (
                                  <ScrollArea className="max-h-[calc(90vh-64px)]">
                                    <div className="px-6 py-5">
                                      {selected.fullData ? (
                                        /* Full-fidelity replay — identical to the Recommendations page result */
                                        <RecommendationResultView
                                          recommendation={selected.fullData}
                                          compact
                                          actions={
                                            <Button onClick={() => downloadReport(selected)} className="bg-primary text-primary-foreground hover:bg-primary/90">
                                              <Download className="w-4 h-4 mr-2" /> Download Full Report
                                            </Button>
                                          }
                                        />
                                      ) : (
                                        /* Legacy fallback for recommendations saved before full-data capture */
                                        <LegacyHistoryView rec={selected} onDownload={() => downloadReport(selected)} />
                                      )}
                                    </div>
                                  </ScrollArea>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => downloadReport(rec)}
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              aria-label={`Download report for ${rec.recommendedProgram}`}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="Empty state">
          <div className="bg-card border border-border rounded-lg p-10 text-center">
            <span className="icon-tile h-12 w-12 rounded-md mx-auto mb-4">
              <ScrollText className="h-6 w-6" />
            </span>
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">No recommendations on file</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
              Generate your first program recommendation to begin your guidance record.
            </p>
            <Button onClick={() => navigate("student-recommendations")} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <ScrollText className="w-4 h-4 mr-2" /> Generate Recommendation
            </Button>
          </div>
        </section>
      )}
    </motion.div>
  );
}

/**
 * Legacy fallback view for recommendations saved before the full-data
 * capture feature. Shows the limited fields that were persisted.
 * New recommendations use RecommendationResultView instead.
 */
function LegacyHistoryView({ rec, onDownload }: { rec: any; onDownload: () => void }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2 p-3 rounded-md border border-warning/30 bg-warning/5 text-xs">
        <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
        <p className="text-muted-foreground">
          This recommendation was saved before full result capture was enabled, so only the
          summary fields are available. Generate a new recommendation to see the complete result.
        </p>
      </div>

      {/* Summary banner */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="stat-value text-5xl leading-none">{rec.confidence}%</div>
          <div>
            <div className="text-sm font-medium text-foreground">Confidence Score</div>
            <div className="text-xs text-muted-foreground">{rec.matchingTrack} Track</div>
          </div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-5">
        <div className="space-y-5">
          <div>
            <h4 className="font-display font-semibold text-sm mb-2">Explanation</h4>
            <p className="text-[0.875rem] text-foreground/80 leading-relaxed">{rec.explanation}</p>
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm mb-2">Strengths</h4>
            <div className="flex flex-wrap gap-1.5">
              {rec.strengths.map((s: string) => (
                <Badge key={s} variant="outline" className="status-neutral">{s}</Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm mb-2 flex items-center gap-1.5"><GitBranch className="w-4 h-4 text-muted-foreground" /> How this was formed</h4>
            <div className="space-y-2 bg-secondary/50 rounded-md p-3.5 border border-border/60">
              {rec.decisionPath.map((p: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed">
                  <span className="shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-[0.6875rem] font-semibold">{idx + 1}</span>
                  <span className="text-foreground/80">{p}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <h4 className="font-display font-semibold text-sm mb-2">Top 5 Programs</h4>
            <div className="space-y-1">
              {rec.topPrograms.map((p: any, idx: number) => (
                <div key={p.program} className="flex justify-between items-center text-[0.875rem] py-1.5 border-b border-border/40 last:border-0">
                  <span className="min-w-0 truncate pr-2"><span className="text-muted-foreground mr-1.5">{idx + 1}.</span>{p.program}</span>
                  <span className="font-semibold stat-value text-base shrink-0">{p.confidence}%</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm mb-2">Careers</h4>
            <div className="flex flex-wrap gap-1.5">
              {rec.careers.map((c: string) => (
                <Badge key={c} variant="outline">{c}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Button onClick={onDownload} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        <Download className="w-4 h-4 mr-2" /> Download Report
      </Button>
    </div>
  );
}
