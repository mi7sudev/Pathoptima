"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  UploadCloud, FileText, Image as ImageIcon, Trash2, CheckCircle2, AlertCircle, ScrollText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function StudentTranscript() {
  const { toast } = useToast();
  const [transcripts, setTranscripts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadTranscripts();
  }, []);

  async function loadTranscripts() {
    try {
      const res = await apiFetch("/api/transcripts");
      setTranscripts(res.transcripts);
    } catch {} finally { setLoading(false); }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", file.type.includes("pdf") ? "PDF" : "IMAGE");
      await apiFetch("/api/transcripts", { method: "POST", body: formData });
      toast({ title: "Transcript uploaded", description: `${file.name} has been processed.` });
      await loadTranscripts();
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally { setUploading(false); }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/transcripts/${id}`, { method: "DELETE" });
      toast({ title: "Transcript deleted" });
      await loadTranscripts();
    } catch (err: any) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-48 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-64 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Page header */}
      <header>
        <span className="eyebrow">Documents</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Transcript
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
          Upload your Senior High School transcript (PDF or image) and we&apos;ll extract your grades automatically. Files are kept on your student record for counselor review.
        </p>
        <div className="hairline mt-4" />
      </header>

      {/* Upload zone — bordered dashed, NOT glass */}
      <section aria-label="Upload transcript">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileRef.current?.click(); } }}
          aria-label="Upload transcript: drop file or click to browse"
          className={`border-2 border-dashed rounded-lg p-8 sm:p-10 text-center cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            dragOver ? "border-primary bg-secondary" : "border-border bg-card hover:bg-secondary/50"
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={onFileChange}
            className="hidden"
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">Uploading &amp; extracting grades…</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <span className="icon-tile h-11 w-11 rounded-md">
                <UploadCloud className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display font-semibold text-foreground">Drop your transcript here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">Supports PDF, PNG, JPG · Max 10MB</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Uploaded Transcripts — registrar file list / table */}
      <section aria-label="Uploaded transcripts">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">On File</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Uploaded Transcripts</h3>
          </div>
          <span className="text-xs text-muted-foreground hidden sm:block">
            {transcripts.length} {transcripts.length === 1 ? "file" : "files"} on record
          </span>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {transcripts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/40 border-b border-border">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold">File</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold hidden sm:table-cell">Uploaded</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold hidden md:table-cell">Track</th>
                    <th scope="col" className="px-5 py-2.5 text-right eyebrow text-[0.625rem] font-semibold hidden md:table-cell">GWA</th>
                    <th scope="col" className="px-5 py-2.5 text-left eyebrow text-[0.625rem] font-semibold">Status</th>
                    <th scope="col" className="px-5 py-2.5 text-right eyebrow text-[0.625rem] font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transcripts.map((t) => {
                    let extractedTrack: string | null = null;
                    let extractedGwa: string | null = null;
                    if (t.extracted) {
                      try {
                        const d = JSON.parse(t.extracted);
                        extractedTrack = d.track != null ? String(d.track) : null;
                        extractedGwa = d.gwa != null ? String(d.gwa) : null;
                      } catch { /* ignore parse errors */ }
                    }
                    return (
                      <tr key={t.id} className="align-middle">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="icon-tile icon-tile-neutral h-9 w-9 rounded-md shrink-0">
                              {t.fileType === "PDF" ? <FileText className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                            </span>
                            <div className="min-w-0">
                              <div className="font-medium text-sm text-foreground truncate max-w-[220px]">{t.fileName}</div>
                              <div className="text-xs text-muted-foreground sm:hidden mt-0.5">
                                {new Date(t.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                              </div>
                              {/* Inline extracted summary on small screens */}
                              {extractedTrack && (
                                <div className="md:hidden mt-1 text-xs text-muted-foreground">
                                  {extractedTrack}{extractedGwa ? ` · GWA ${extractedGwa}` : ""}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-xs text-muted-foreground hidden sm:table-cell whitespace-nowrap">
                          {new Date(t.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                        </td>
                        <td className="px-5 py-3 text-sm text-foreground hidden md:table-cell">
                          {extractedTrack ? <span className="font-medium">{extractedTrack}</span> : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="px-5 py-3 text-right hidden md:table-cell">
                          {extractedGwa ? <span className="font-display font-semibold text-foreground">{extractedGwa}</span> : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="outline" className={t.status === "EXTRACTED" ? "status-success" : "status-warning"}>
                            {t.status === "EXTRACTED" && <CheckCircle2 className="w-3 h-3" />}
                            {t.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8" aria-label={`Delete ${t.fileName}`}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-14 px-5">
              <ScrollText className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="font-display text-base font-semibold text-foreground">No transcripts on file</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                Upload your SHS transcript using the drop zone above. We&apos;ll extract your grades and add them to your academic record.
              </p>
            </div>
          )}
        </div>

        {/* Quiet institutional notice */}
        <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <p>
            Transcripts are processed for grade extraction only and remain visible to your assigned guidance counselor. You may delete a file at any time.
          </p>
        </div>
      </section>
    </motion.div>
  );
}
