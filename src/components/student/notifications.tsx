"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CheckCheck, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-lg bg-card border border-border animate-pulse" />
        <div className="h-80 rounded-lg bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      {/* Page header */}
      <header>
        <span className="eyebrow">Account</span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-1">
          Notifications
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          Official notices from the PathOptima guidance office regarding your account, recommendations, and academic record.
        </p>
        <div className="hairline mt-4" />
      </header>

      {/* Summary bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="stat-value text-3xl">{unread}</span>
          <span className="text-sm text-muted-foreground">unread of {notifications.length} total</span>
        </div>
        {unread > 0 && (
          <Button
            onClick={markAllRead}
            variant="outline"
            className="border-border bg-card hover:bg-secondary"
          >
            <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      {/* Notice list */}
      {notifications.length > 0 ? (
        <section aria-label="Notice board">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`px-5 py-4 flex items-start gap-3 transition-colors ${
                    n.read ? "opacity-65" : "cursor-pointer hover:bg-secondary/40"
                  }`}
                >
                  <span
                    className={`icon-tile h-10 w-10 rounded-md shrink-0 ${n.read ? "icon-tile-neutral" : "icon-tile-info"}`}
                    aria-hidden="true"
                  >
                    <Bell className="h-5 w-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {!n.read && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5"
                            aria-label="Unread"
                          />
                        )}
                        <h3 className="font-display text-sm font-semibold text-foreground leading-snug">
                          {n.title}
                        </h3>
                      </div>
                      <time
                        className="text-xs text-muted-foreground whitespace-nowrap shrink-0 mt-0.5"
                        dateTime={new Date(n.createdAt).toISOString()}
                      >
                        {new Date(n.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section aria-label="Notice board">
          <div className="bg-card border border-border rounded-lg p-10 text-center">
            <BellOff className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-foreground mb-1">No notices</h3>
            <p className="text-sm text-muted-foreground">You have no notifications on file. New notices will appear here.</p>
          </div>
        </section>
      )}
    </motion.div>
  );
}
