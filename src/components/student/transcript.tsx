"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, Image as ImageIcon, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
      <div>
        <span className="eyebrow">Transcript Upload</span>
        <h2 className="text-2xl font-bold text-foreground">Transcript</h2>
        <p className="text-sm text-muted-foreground">Upload your SHS transcript and we&apos;ll extract your grades automatically.</p>
      </div>

      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-primary" /> Upload Transcript
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              dragOver ? "border-primary bg-secondary" : "border-border bg-secondary/50 hover:bg-secondary"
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
                <p className="text-sm text-muted-foreground">Uploading & extracting grades...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Drop your transcript here or click to browse</p>
                  <p className="text-xs text-muted-foreground mt-1">Supports PDF, PNG, JPG · Max 10MB</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="glass border-border card-shadow">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> Uploaded Transcripts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 max-h-96 overflow-y-auto">
          {transcripts.length > 0 ? (
            transcripts.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    {t.fileType === "PDF" ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{t.fileName}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(t.createdAt).toLocaleString()}
                    </div>
                    {t.extracted && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {(() => {
                          try {
                            const d = JSON.parse(t.extracted);
                            return (
                              <Badge variant="secondary" className="text-xs">
                                <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-500" />
                                Extracted: {d.track} · GWA {d.gwa}
                              </Badge>
                            );
                          } catch { return null; }
                        })()}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={t.status === "EXTRACTED" ? "border-emerald-400 text-emerald-600" : "border-amber-400 text-amber-600"}>
                    {t.status}
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10">
              <AlertCircle className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No transcripts uploaded yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
