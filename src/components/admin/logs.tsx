"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ScrollText, User as UserIcon, Clock } from "lucide-react";
import { apiFetch } from "@/lib/stores/auth-store";

const ACTION_TONE: Record<string, string> = {
  REGISTER: "bg-primary/10 text-primary",
  LOGIN: "bg-secondary text-secondary-foreground",
  LOGOUT: "bg-secondary text-secondary-foreground",
  UPDATE_PROFILE: "bg-secondary text-secondary-foreground",
  UPDATE_ACADEMIC: "bg-secondary text-secondary-foreground",
  UPLOAD_TRANSCRIPT: "bg-secondary text-secondary-foreground",
  DELETE_TRANSCRIPT: "bg-destructive/10 text-destructive",
  GENERATE_RECOMMENDATION: "bg-primary/10 text-primary",
  SUBMIT_SURVEY: "bg-secondary text-secondary-foreground",
  RETRAIN_MODEL: "bg-primary/10 text-primary",
  IMPORT_DATASET: "bg-primary/10 text-primary",
  CLEAR_DATASET: "bg-destructive/10 text-destructive",
  UPDATE_USER: "bg-secondary text-secondary-foreground",
  DELETE_USER: "bg-destructive/10 text-destructive",
  CREATE_PROGRAM: "bg-primary/10 text-primary",
  DELETE_PROGRAM: "bg-destructive/10 text-destructive",
};

export function AdminLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/admin/logs?limit=100");
        setLogs(res.logs);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-96 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="Activity logs">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">System · Audit Trail</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {logs.length} recent activities
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Activity Logs
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              A chronological record of system events — logins, profile updates, recommendations, model retrains, and administrative actions.
            </p>
          </div>
        </div>
      </section>

      {/* Log timeline */}
      <section aria-label="System activity">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Timeline</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">Recent Activity</h3>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg">
          <div className="max-h-[70vh] overflow-y-auto divide-y divide-border/50">
            {logs.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.01, 0.5) }}
                className="flex items-start gap-3 px-5 py-3.5"
              >
                <span className="icon-tile h-9 w-9 shrink-0 rounded-md mt-0.5">
                  <ScrollText className="h-4 w-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[0.625rem] font-semibold ${ACTION_TONE[log.action] || "bg-secondary text-secondary-foreground"}`}>
                      {log.action}
                    </span>
                    {log.user && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <UserIcon className="w-3 h-3" /> {log.user.fullname}
                      </span>
                    )}
                  </div>
                  {log.details && <p className="text-sm text-muted-foreground mt-1">{log.details}</p>}
                  <p className="text-xs text-muted-foreground/70 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" /> {new Date(log.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
              </motion.div>
            ))}
            {logs.length === 0 && (
              <div className="text-center py-16">
                <ScrollText className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">No activity logged</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
