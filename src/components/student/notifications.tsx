"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CheckCheck, BellOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/stores/auth-store";

export function StudentNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const res = await apiFetch("/api/notifications");
      setNotifications(res.notifications);
      setUnread(res.unread);
    } catch {} finally { setLoading(false); }
  }

  async function markAllRead() {
    await apiFetch("/api/notifications", { method: "PATCH", body: JSON.stringify({ all: true }) });
    await load();
  }

  async function markRead(id: string) {
    await apiFetch("/api/notifications", { method: "PATCH", body: JSON.stringify({ id }) });
    await load();
  }

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Notifications</h2>
          <p className="text-sm text-muted-foreground">{unread} unread of {notifications.length} total</p>
        </div>
        {unread > 0 && (
          <Button onClick={markAllRead} variant="outline" className="glass border-purple-300/40">
            <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => !n.read && markRead(n.id)}
              className={`cursor-pointer rounded-xl border p-4 transition-all ${
                n.read
                  ? "glass border-white/20 opacity-70"
                  : "glass-strong border-purple-300/40 hover:border-purple-400"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${n.read ? "bg-muted-foreground/20" : "gradient-primary glow-purple"}`}>
                  <Bell className={`w-5 h-5 ${n.read ? "text-muted-foreground" : "text-white"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{n.title}</h3>
                    {!n.read && <span className="w-2 h-2 bg-pink-500 rounded-full" />}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="glass border-white/30 card-shadow">
          <CardContent className="p-10 text-center">
            <BellOff className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <h3 className="font-semibold mb-1">No notifications</h3>
            <p className="text-sm text-muted-foreground">You&apos;re all caught up!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
