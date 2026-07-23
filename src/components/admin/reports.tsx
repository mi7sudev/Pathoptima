"use client";

import { motion } from "framer-motion";
import { FileDown, Users, GraduationCap, Brain, FileText, Database, Cpu, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const REPORTS = [
  { type: "users", title: "Users Report", desc: "All registered users with roles and registration dates", icon: Users },
  { type: "students", title: "Academic Records", desc: "Complete student profiles and academic grades", icon: GraduationCap },
  { type: "recommendations", title: "Recommendations Report", desc: "All generated recommendations with confidence scores", icon: Brain },
  { type: "surveys", title: "Survey Results", desc: "All survey responses categorized by topic", icon: FileText },
  { type: "dataset", title: "ML Dataset Export", desc: "Complete training dataset (CSV format)", icon: Database },
  { type: "ml", title: "ML Statistics", desc: "Model accuracy, precision, recall, F1 across versions", icon: Cpu },
];

export function AdminReports() {
  const { toast } = useToast();

  async function download(type: string) {
    try {
      const token = (await import("@/lib/stores/auth-store")).useAuthStore.getState().token;
      const res = await fetch(`/api/admin/reports?type=${type}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Report downloaded", description: `${type}-report.csv` });
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message, variant: "destructive" });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reports & Exports</h2>
        <p className="text-sm text-muted-foreground">Download system data as CSV files</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORTS.map((r, i) => (
          <motion.div key={r.type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass border-border card-shadow hover:card-shadow-lg transition-all h-full">
              <CardContent className="p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-3">
                  <r.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-1 text-foreground">{r.title}</h3>
                <p className="text-xs text-muted-foreground mb-4">{r.desc}</p>
                <Button onClick={() => download(r.type)} variant="outline" size="sm" className="w-full">
                  <Download className="w-4 h-4 mr-2" /> Download CSV
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass border-border card-shadow">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
              <FileDown className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold mb-1 text-foreground">Export Format</h3>
              <p className="text-sm text-muted-foreground">
                All reports are exported in CSV format compatible with Microsoft Excel, Google Sheets, and Apple Numbers.
                The ML Dataset export can be re-imported into the system via the Dataset Manager.
              </p>
              <div className="flex gap-2 mt-3">
                <Badge variant="secondary">CSV</Badge>
                <Badge variant="secondary">UTF-8</Badge>
                <Badge variant="secondary">Excel Ready</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
