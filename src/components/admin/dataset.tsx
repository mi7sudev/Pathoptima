"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, UploadCloud, Search, Trash2, RefreshCw, FileDown, AlertCircle, Table } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Dataset Manager</h2>
          <p className="text-sm text-muted-foreground">{data?.total || 0} total records</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={downloadTemplate} className="glass border-purple-300/40">
            <FileDown className="w-4 h-4 mr-1" /> Template
          </Button>
          <Button variant="outline" size="sm" onClick={clearDataset} className="text-destructive">
            <Trash2 className="w-4 h-4 mr-1" /> Clear All
          </Button>
        </div>
      </div>

      {/* Upload */}
      <Card className="glass border-white/30 card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-purple-500" /> Import CSV
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              ref={fileRef[0]}
              type="file"
              accept=".csv"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
              className="hidden"
            />
            <Button onClick={() => fileRef[0]?.current?.click()} disabled={uploading} className="gradient-primary text-white">
              {uploading ? <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : <><UploadCloud className="w-4 h-4 mr-2" /> Choose CSV</>}
            </Button>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={replaceMode} onChange={(e) => setReplaceMode(e.target.checked)} className="w-4 h-4 accent-purple-600" />
              Replace existing dataset
            </label>
            <div className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
              <AlertCircle className="w-3 h-3" /> CSV columns: track,gwa,english,math,science,filipino,ict,specialized_subjects,college_program
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Select value={track} onValueChange={(v) => { setTrack(v); setPage(1); }}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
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

      {/* Table */}
      <Card className="glass border-white/30 card-shadow">
        <CardContent className="p-0">
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="sticky top-0 glass-strong border-b border-white/20">
                <tr>
                  <th className="text-left p-3 font-medium">Track</th>
                  <th className="text-left p-3 font-medium">GWA</th>
                  <th className="text-left p-3 font-medium hidden sm:table-cell">Eng</th>
                  <th className="text-left p-3 font-medium hidden sm:table-cell">Math</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Sci</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Fil</th>
                  <th className="text-left p-3 font-medium hidden lg:table-cell">ICT</th>
                  <th className="text-left p-3 font-medium hidden lg:table-cell">Spec</th>
                  <th className="text-left p-3 font-medium">College Program</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : data?.rows?.length === 0 ? (
                  <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">No records</td></tr>
                ) : (
                  data?.rows?.map((r: any, i: number) => (
                    <tr key={r.id} className="border-b border-border/40 hover:bg-purple-50/30 dark:hover:bg-purple-950/10">
                      <td className="p-3"><Badge variant="secondary" className="text-xs">{r.track}</Badge></td>
                      <td className="p-3 font-semibold">{r.gwa}</td>
                      <td className="p-3 hidden sm:table-cell">{r.english}</td>
                      <td className="p-3 hidden sm:table-cell">{r.math}</td>
                      <td className="p-3 hidden md:table-cell">{r.science}</td>
                      <td className="p-3 hidden md:table-cell">{r.filipino}</td>
                      <td className="p-3 hidden lg:table-cell">{r.ict}</td>
                      <td className="p-3 hidden lg:table-cell">{r.specializedSubjects}</td>
                      <td className="p-3 text-xs">{r.collegeProgram}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {data?.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Page {data.page} of {data.totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="glass border-purple-300/40">Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="glass border-purple-300/40">Next</Button>
          </div>
        </div>
      )}

      {/* Distribution */}
      {data?.trackDistribution && (
        <Card className="glass border-white/30 card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Table className="w-4 h-4 text-purple-500" /> Track Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {data.trackDistribution.map((t: any) => (
                <div key={t.track} className="p-3 rounded-lg glass border-white/20 text-center">
                  <div className="text-xs text-muted-foreground">{t.track}</div>
                  <div className="text-xl font-bold gradient-text">{t._count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
