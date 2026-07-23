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
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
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
                          <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">{rec.confidence}%</div>
                      <div className="text-xs text-muted-foreground">confidence</div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelected(rec)} className="border-border">
                          Details <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[85vh] glass-strong border-border">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-primary" /> {selected?.recommendedProgram}
                          </DialogTitle>
                        </DialogHeader>
                        {selected && (
                          <ScrollArea className="max-h-[70vh] pr-4">
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <div className="text-4xl font-bold text-primary">{selected.confidence}%</div>
                                <div className="text-sm text-muted-foreground">Confidence Score · {selected.matchingTrack} Track</div>
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm mb-1">Explanation</h4>
                                <p className="text-sm text-muted-foreground">{selected.explanation}</p>
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm mb-1">Strengths</h4>
                                <div className="flex flex-wrap gap-1.5">
                                  {selected.strengths.map((s: string) => (
                                    <Badge key={s} variant="secondary">{s}</Badge>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm mb-2 flex items-center gap-1"><GitBranch className="w-4 h-4" /> How this was formed</h4>
                                <div className="space-y-1.5 bg-secondary/50 rounded-lg p-3">
                                  {selected.decisionPath.map((p: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-2 text-xs font-mono">
                                      <span className="text-primary">{idx + 1}.</span>
                                      <span>{p}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm mb-2">Top 5 Programs</h4>
                                <div className="space-y-1.5">
                                  {selected.topPrograms.map((p: any, idx: number) => (
                                    <div key={p.program} className="flex justify-between text-sm">
                                      <span>{idx + 1}. {p.program}</span>
                                      <span className="font-semibold">{p.confidence}%</span>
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
                              <Button onClick={() => downloadReport(selected)} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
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
