"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ScrollText, Activity, User as UserIcon, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/stores/auth-store";

const ACTION_COLORS: Record<string, string> = {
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

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Activity Logs</h2>
        <p className="text-sm text-muted-foreground">{logs.length} recent activities</p>
      </div>

      <Card className="glass border-border card-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-primary" /> System Activity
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
                className="flex items-start gap-3 p-3 rounded-lg glass border-border"
              >
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className={`text-xs ${ACTION_COLORS[log.action] || "bg-secondary text-secondary-foreground"}`}>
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
