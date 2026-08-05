"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, Trash2, RefreshCw, FileDown, AlertCircle, Table } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AdminDataset() {
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [track, setTrack] = useState("ALL");
  const [program, setProgram] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useState<HTMLInputElement>(null);
  const [replaceMode, setReplaceMode] = useState(false);

  useEffect(() => { load(); }, [page, track, program]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "15" });
      if (track !== "ALL") params.set("track", track);
      if (program) params.set("program", program);
      const res = await apiFetch(`/api/admin/dataset?${params}`);
      setData(res);
    } catch {} finally { setLoading(false); }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("replace", String(replaceMode));
      const res = await apiFetch("/api/import-dataset", { method: "POST", body: formData });
      toast({ title: "Import complete", description: `Imported ${res.imported} rows (${res.errors} errors)` });
      await load();
    } catch (err: any) {
      toast({ title: "Import failed", description: err.message, variant: "destructive" });
    } finally { setUploading(false); }
  }

  async function clearDataset() {
    if (!confirm("Clear the ENTIRE dataset? This cannot be undone.")) return;
    try {
      await apiFetch("/api/admin/dataset", { method: "DELETE" });
      toast({ title: "Dataset cleared" });
      await load();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  }

  function downloadTemplate() {
    const csv = "track,gwa,english,math,science,filipino,ict,specialized_subjects,college_program\nSTEM,91.5,90,93,92,88,95,91,BS Computer Science\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "dataset-template.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="Dataset manager">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Catalog · Training Data</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {data?.total || 0} total records
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  Dataset Manager
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  Manage the machine learning training dataset. Import CSV files, browse records, and monitor track distribution.
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={downloadTemplate} className="border-border bg-card hover:bg-secondary">
                  <FileDown className="w-4 h-4 mr-1.5" /> Template
                </Button>
                <Button variant="outline" size="sm" onClick={clearDataset} className="border-border bg-card hover:bg-secondary text-destructive hover:text-destructive">
                  <Trash2 className="w-4 h-4 mr-1.5" /> Clear All
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upload */}
      <section aria-label="Import CSV">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-display text-base font-semibold text-foreground">Import CSV</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Upload a CSV file to add or replace training records</p>
          </div>
          <div className="p-5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                ref={fileRef[0]}
                type="file"
                accept=".csv"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
                className="hidden"
              />
              <Button onClick={() => fileRef[0]?.current?.click()} disabled={uploading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                {uploading ? <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><UploadCloud className="w-4 h-4 mr-2" /> Choose CSV</>}
              </Button>
              <label className="flex items-center gap-2 text-sm cursor-pointer text-muted-foreground">
                <input type="checkbox" checked={replaceMode} onChange={(e) => setReplaceMode(e.target.checked)} className="w-4 h-4 accent-[#95271D]" />
                Replace existing dataset
              </label>
              <div className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span className="truncate">track, gwa, english, math, science, filipino, ict, specialized_subjects, college_program</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Table */}
      <section aria-label="Dataset records">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Records</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Training Data</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={track} onValueChange={(v) => { setTrack(v); setPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Tracks</SelectItem>
                <SelectItem value="STEM">STEM</SelectItem>
                <SelectItem value="ABM">ABM</SelectItem>
                <SelectItem value="HUMSS">HUMSS</SelectItem>
                <SelectItem value="TVL">TVL</SelectItem>
                <SelectItem value="GAS">GAS</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Filter by program..." value={program} onChange={(e) => { setProgram(e.target.value); setPage(1); }} className="w-48" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="sticky top-0 bg-secondary/80 backdrop-blur border-b border-border">
                <tr>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">Track</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">GWA</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Eng</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Math</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden md:table-cell">Sci</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden md:table-cell">Fil</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden lg:table-cell">ICT</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden lg:table-cell">Spec</th>
                  <th className="text-left p-3 font-medium text-xs uppercase tracking-wide text-muted-foreground">College Program</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : data?.rows?.length === 0 ? (
                  <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">No records</td></tr>
                ) : (
                  data?.rows?.map((r: any) => (
                    <tr key={r.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/40">
                      <td className="p-3"><span className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-[0.625rem] font-semibold text-secondary-foreground">{r.track}</span></td>
                      <td className="p-3 font-display font-semibold text-foreground">{r.gwa}</td>
                      <td className="p-3 hidden sm:table-cell">{r.english}</td>
                      <td className="p-3 hidden sm:table-cell">{r.math}</td>
                      <td className="p-3 hidden md:table-cell">{r.science}</td>
                      <td className="p-3 hidden md:table-cell">{r.filipino}</td>
                      <td className="p-3 hidden lg:table-cell">{r.ict}</td>
                      <td className="p-3 hidden lg:table-cell">{r.specializedSubjects}</td>
                      <td className="p-3 text-xs text-muted-foreground">{r.collegeProgram}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {data?.totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-muted-foreground">Page {data.page} of {data.totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="border-border bg-card hover:bg-secondary">Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="border-border bg-card hover:bg-secondary">Next</Button>
            </div>
          </div>
        )}
      </section>

      {/* Distribution */}
      {data?.trackDistribution && (
        <section aria-label="Track distribution">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="eyebrow">Distribution</span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Records per Track</h3>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <dl className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-border">
              {data.trackDistribution.map((t: any) => (
                <div key={t.track} className="px-5 py-4 text-center">
                  <div className="eyebrow text-[0.625rem] mb-1.5">{t.track}</div>
                  <div className="font-display text-2xl font-semibold text-foreground leading-none">{t._count}</div>
                  <div className="text-[0.6875rem] text-muted-foreground mt-1.5">records</div>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}
