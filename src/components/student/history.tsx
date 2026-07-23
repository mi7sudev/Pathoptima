"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { History, Clock, Download, ChevronRight, Target, GitBranch } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function StudentHistory() {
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
    const report = `
PATHOPTIMA - RECOMMENDATION REPORT
===================================
Date: ${new Date(rec.createdAt).toLocaleString()}

RECOMMENDED PROGRAM: ${rec.recommendedProgram}
CONFIDENCE: ${rec.confidence}%
TRACK: ${rec.matchingTrack}

EXPLANATION:
${rec.explanation}

STRENGTHS:
${rec.strengths.map((s: string) => `  • ${s}`).join("\n")}

TOP PROGRAMS:
${rec.topPrograms.map((p: any, i: number) => `  ${i + 1}. ${p.program} - ${p.confidence}%`).join("\n")}

DECISION PATH:
${rec.decisionPath.map((p: string, i: number) => `  ${i + 1}. ${p}`).join("\n")}

CAREERS:
${rec.careers.map((c: string) => `  • ${c}`).join("\n")}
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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="eyebrow">History</span>
          <h2 className="text-2xl font-bold text-foreground">Recommendation History</h2>
          <p className="text-sm text-muted-foreground">{recommendations.length} total recommendations</p>
        </div>
      </div>

      {recommendations.length > 0 ? (
        <div className="grid gap-4">
          {recommendations.map((rec) => (
            <Card key={rec.id} className="glass border-border card-shadow hover:card-shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="icon-tile icon-tile-neutral h-10 w-10 shrink-0">
                      <History className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{rec.recommendedProgram}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {new Date(rec.createdAt).toLocaleString()}
                      </div>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        <Badge variant="secondary" className="text-xs">{rec.matchingTrack}</Badge>
                        {rec.strengths.slice(0, 2).map((s: string) => (
                          <Badge key={s} variant="outline" className="text-xs status-neutral">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-2xl stat-value">{rec.confidence}%</div>
                      <div className="text-xs text-muted-foreground">confidence</div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelected(rec)} className="border-border">
                          Details <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[90vh] glass-strong border-border p-0 overflow-hidden">
                        <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
                          <DialogTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-primary" /> {selected?.recommendedProgram}
                          </DialogTitle>
                        </DialogHeader>
                        {selected && (
                          <ScrollArea className="max-h-[calc(90vh-64px)]">
                            <div className="px-6 py-5">
                              {/* Summary banner — landscape */}
                              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 mb-5 border-b border-border">
                                <div className="flex items-center gap-4">
                                  <div className="text-5xl stat-value leading-none">{selected.confidence}%</div>
                                  <div>
                                    <div className="text-sm font-medium">Confidence Score</div>
                                    <div className="text-xs text-muted-foreground">{selected.matchingTrack} Track</div>
                                  </div>
                                </div>
                                <div className="text-xs text-muted-foreground sm:ml-auto flex items-center gap-1.5">
                                  <Clock className="w-3 h-3" />
                                  {new Date(selected.createdAt).toLocaleString()}
                                </div>
                              </div>

                              {/* Two-column landscape layout for better readability */}
                              <div className="grid md:grid-cols-2 gap-x-10 gap-y-5">
                                {/* Left column — narrative + reasoning */}
                                <div className="space-y-5">
                                  <div>
                                    <h4 className="font-semibold text-sm mb-2">Explanation</h4>
                                    <p className="text-[0.875rem] text-foreground/80 leading-relaxed">{selected.explanation}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm mb-2">Strengths</h4>
                                    <div className="flex flex-wrap gap-1.5">
                                      {selected.strengths.map((s: string) => (
                                        <Badge key={s} variant="outline" className="status-neutral">{s}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1.5"><GitBranch className="w-4 h-4 text-muted-foreground" /> How this was formed</h4>
                                    <div className="space-y-2 bg-secondary/50 rounded-lg p-3.5 border border-border/60">
                                      {selected.decisionPath.map((p: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed">
                                          <span className="shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-[0.6875rem] font-semibold">{idx + 1}</span>
                                          <span className="text-foreground/80">{p}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                {/* Right column — data + outcomes */}
                                <div className="space-y-5">
                                  <div>
                                    <h4 className="font-semibold text-sm mb-2">Top 5 Programs</h4>
                                    <div className="space-y-1">
                                      {selected.topPrograms.map((p: any, idx: number) => (
                                        <div key={p.program} className="flex justify-between items-center text-[0.875rem] py-1.5 border-b border-border/40 last:border-0">
                                          <span className="min-w-0 truncate pr-2"><span className="text-muted-foreground mr-1.5">{idx + 1}.</span>{p.program}</span>
                                          <span className="font-semibold stat-value text-base shrink-0">{p.confidence}%</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm mb-2">Careers</h4>
                                    <div className="flex flex-wrap gap-1.5">
                                      {selected.careers.map((c: string) => (
                                        <Badge key={c} variant="outline">{c}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <Button onClick={() => downloadReport(selected)} className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90">
                                <Download className="w-4 h-4 mr-2" /> Download Report
                              </Button>
                            </div>
                          </ScrollArea>
                        )}
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" onClick={() => downloadReport(rec)}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="glass border-border card-shadow">
          <CardContent className="p-10 text-center">
            <History className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <h3 className="font-semibold mb-1">No recommendations yet</h3>
            <p className="text-sm text-muted-foreground">Get your first program recommendation to see it here.</p>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
