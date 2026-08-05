"use client";

import { motion } from "framer-motion";
import { FileDown, Users, GraduationCap, Brain, FileText, Database, Cpu, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="Reports and exports">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">System · Data Exports</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {REPORTS.length} reports available
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Reports &amp; Exports
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              Download system data as CSV files for offline analysis, archiving, or import into spreadsheet applications.
            </p>
          </div>
        </div>
      </section>

      {/* Reports grid */}
      <section aria-label="Available reports">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Directory</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">All Reports</h3>
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORTS.map((r, i) => (
            <motion.div key={r.type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="bg-card border border-border rounded-lg h-full flex flex-col">
                <div className="px-5 py-4 border-b border-border flex items-center gap-3">
                  <span className="icon-tile h-9 w-9 shrink-0 rounded-md">
                    <r.icon className="h-4 w-4" />
                  </span>
                  <h3 className="font-display font-semibold text-sm text-foreground">{r.title}</h3>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-muted-foreground mb-4 flex-1">{r.desc}</p>
                  <Button onClick={() => download(r.type)} variant="outline" size="sm" className="w-full border-border bg-card hover:bg-secondary justify-center">
                    <Download className="w-4 h-4 mr-2" /> Download CSV
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Export format note */}
      <section aria-label="Export format">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <span className="icon-tile h-9 w-9 shrink-0 rounded-md">
              <FileDown className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">Export Format</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Compatibility and re-import notes</p>
            </div>
          </div>
          <div className="p-5">
            <p className="text-sm text-muted-foreground">
              All reports are exported in CSV format compatible with Microsoft Excel, Google Sheets, and Apple Numbers.
              The ML Dataset export can be re-imported into the system via the Dataset Manager.
            </p>
            <div className="flex gap-2 mt-3">
              <span className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-[0.625rem] font-semibold text-secondary-foreground">CSV</span>
              <span className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-[0.625rem] font-semibold text-secondary-foreground">UTF-8</span>
              <span className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-[0.625rem] font-semibold text-secondary-foreground">Excel Ready</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
