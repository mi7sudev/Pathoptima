"use client";

import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Bell, Menu, X, ChevronRight, Moon, Sun, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouterStore, type Route } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useTheme } from "next-themes";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export type NavItem = {
  route: Route;
  label: string;
  icon: any;
};

export function DashboardShell({
  navItems,
  children,
  title,
  subtitle,
}: {
  navItems: NavItem[];
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { route, navigate } = useRouterStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const isAdmin = user?.role === "ADMIN";

  function handleLogout() {
    logout();
    toast({ title: "Signed out", description: "You have been logged out successfully." });
    navigate("landing");
  }

  function handleNav(r: Route) {
    navigate(r);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="absolute inset-0 gradient-bg -z-10" />

      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 glass border-r border-border z-40">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <button onClick={() => navigate(isAdmin ? "admin-dashboard" : "student-dashboard")} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white border border-border flex items-center justify-center overflow-hidden shrink-0">
              <img src="/logo.png" alt="PathOptima logo" width={32} height={32} className="h-8 w-8 object-contain" />
            </div>
            <div className="leading-none">
              <span className="font-display font-semibold text-[1.05rem] text-foreground tracking-tight">PathOptima</span>
              <span className="block text-[0.625rem] text-muted-foreground tracking-wider uppercase mt-0.5">Guidance Portal</span>
            </div>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          <div className="px-3 py-2"><span className="eyebrow">Menu</span></div>
          {navItems.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                onClick={() => handleNav(item.route)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {active && <ChevronRight className="w-4 h-4" />}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 p-2 rounded-lg">
            <Avatar className="w-9 h-9">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                {user?.fullname?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user?.fullname}</div>
              <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full mt-1 justify-start text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 glass-strong border-r border-border z-50 lg:hidden flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-white border border-border flex items-center justify-center overflow-hidden shrink-0">
                    <img src="/logo.png" alt="PathOptima logo" width={32} height={32} className="h-8 w-8 object-contain" />
                  </div>
                  <div className="leading-none">
                    <span className="font-display font-semibold text-[1.05rem] text-foreground tracking-tight">PathOptima</span>
                    <span className="block text-[0.625rem] text-muted-foreground tracking-wider uppercase mt-0.5">Guidance Portal</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
                <div className="px-3 py-2"><span className="eyebrow">Menu</span></div>
                {navItems.map((item) => {
                  const active = route === item.route;
                  return (
                    <button
                      key={item.route}
                      onClick={() => handleNav(item.route)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      )}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-border">
                <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start text-muted-foreground hover:text-destructive">
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 sticky top-0 z-30 topbar-gradient border-b border-black/10 flex items-center justify-between px-4 sm:px-6 text-white">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden text-white hover:bg-white/15 hover:text-white" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight text-white tracking-tight">{title}</h1>
              {subtitle && <p className="text-xs text-white/70 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/15 hover:text-white"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/15 hover:text-white relative" onClick={() => navigate(isAdmin ? "admin-logs" : "student-notifications")}>
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-300 rounded-full ring-2 ring-black/20" />
            </Button>
            <Avatar className="w-8 h-8 cursor-pointer ring-2 ring-white/40 ml-1" onClick={() => navigate(isAdmin ? "admin-dashboard" : "student-profile")}>
              <AvatarFallback className="bg-white/20 text-white text-xs font-medium">
                {user?.fullname?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-border/60 py-4 px-6 text-center text-xs text-muted-foreground">
          PathOptima · College Program Guidance for Senior High School · Aligned with CHED-recognized programs
        </footer>
      </div>
    </div>
  );
}
