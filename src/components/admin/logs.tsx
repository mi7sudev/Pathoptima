"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ScrollText, Activity, User as UserIcon, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/stores/auth-store";

const ACTION_COLORS: Record<string, string> = {
  REGISTER: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  LOGIN: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
  LOGOUT: "bg-gray-100 text-gray-700 dark:bg-gray-800/40 dark:text-gray-300",
  UPDATE_PROFILE: "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
  UPDATE_ACADEMIC: "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
  UPLOAD_TRANSCRIPT: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  DELETE_TRANSCRIPT: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  GENERATE_RECOMMENDATION: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
  SUBMIT_SURVEY: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300",
  RETRAIN_MODEL: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/40 dark:text-fuchsia-300",
  IMPORT_DATASET: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
  CLEAR_DATASET: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  UPDATE_USER: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  DELETE_USER: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  CREATE_PROGRAM: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  DELETE_PROGRAM: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Activity Logs</h2>
        <p className="text-sm text-muted-foreground">{logs.length} recent activities</p>
      </div>

      <Card className="glass border-white/30 card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-purple-500" /> System Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[70vh] overflow-y-auto space-y-2">
            {logs.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.01, 0.5) }}
                className="flex items-start gap-3 p-3 rounded-lg glass border-white/20"
              >
                <div className="w-9 h-9 rounded-lg bg-muted/40 flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4 text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className={`text-xs ${ACTION_COLORS[log.action] || "bg-gray-100 text-gray-700"}`}>
                      {log.action}
                    </Badge>
                    {log.user && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <UserIcon className="w-3 h-3" /> {log.user.fullname}
                      </span>
                    )}
                  </div>
                  {log.details && <p className="text-sm text-muted-foreground mt-1">{log.details}</p>}
                  <p className="text-xs text-muted-foreground/70 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" /> {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
            {logs.length === 0 && (
              <div className="text-center py-10 text-muted-foreground">
                <ScrollText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                No activity logged
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
