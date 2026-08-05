"use client";

import { ReactNode, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Bell, Menu, X, Moon, Sun, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouterStore, type Route } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useTheme } from "next-themes";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ChatWidget } from "@/components/shared/chat-widget";

export type NavItem = {
  route: Route;
  label: string;
  icon: any;
  /** Optional section heading. Items sharing the same section string render
   *  under a serif section label in the sidebar. Items without a section
   *  render in an ungrouped list. */
  section?: string;
};

type NavGroup = { section: string; items: NavItem[] };

/* -------------------------------------------------------------------------- */
/*  Sidebar sub-components (extracted to satisfy react-hooks/static-components)*/
/* -------------------------------------------------------------------------- */

function SidebarBrand({ isAdmin, onHome }: { isAdmin: boolean; onHome: () => void }) {
  return (
    <button
      onClick={onHome}
      className="flex items-center gap-2.5 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/40"
      aria-label="PathOptima — home"
    >
      <div className="w-12 h-12 rounded-md bg-white border border-border flex items-center justify-center overflow-hidden shrink-0">
        <img src="/logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
      </div>
      <div className="leading-none text-left">
        <span className="font-display font-semibold text-[1.05rem] text-foreground tracking-tight block">
          PathOptima
        </span>
        <span className="text-[0.625rem] text-muted-foreground tracking-[0.12em] uppercase mt-1 block">
          {isAdmin ? "Administrator Portal" : "Guidance Portal"}
        </span>
      </div>
    </button>
  );
}

function NavList({
  groups,
  activeRoute,
  onNav,
  onClose,
}: {
  groups: NavGroup[];
  activeRoute: Route;
  onNav: (r: Route) => void;
  onClose?: () => void;
}) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Dashboard sections">
      {groups.map((group) => (
        <div key={group.section || "ungrouped"}>
          {group.section && (
            <div className="px-2 mb-1.5">
              <span className="font-display text-[0.6875rem] font-semibold tracking-[0.1em] uppercase text-primary/70">
                {group.section}
              </span>
            </div>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = activeRoute === item.route;
              const Icon = item.icon;
              return (
                <li key={item.route}>
                  <button
                    onClick={() => {
                      onClose?.();
                      onNav(item.route);
                    }}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "nav-link w-full flex items-center gap-3 px-3 py-2 rounded-md text-[0.875rem] text-left",
                      active
                        ? "nav-link-active"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon className="w-[1.0625rem] h-[1.0625rem] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                    <span className="flex-1 truncate">{item.label}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFoot({
  fullname,
  email,
  initials,
  onSignOut,
}: {
  fullname?: string;
  email?: string;
  initials: string;
  onSignOut: () => void;
}) {
  return (
    <div className="border-t border-border p-3 space-y-2">
      <div className="flex items-center gap-3 px-2 py-1.5">
        <Avatar className="w-9 h-9 rounded-md">
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium rounded-md">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate text-foreground">{fullname}</div>
          <div className="text-xs text-muted-foreground truncate">{email}</div>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onSignOut}
        className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-medium"
      >
        <LogOut className="w-4 h-4 mr-2" /> Sign Out
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DashboardShell                                                            */
/* -------------------------------------------------------------------------- */

/**
 * DashboardShell — institutional two-tier layout for the authenticated app.
 *
 * Matches the SiteHeader (landing page) language:
 *   1. Utility strip (thin deep-red `topbar-gradient`, h-8) — office name on
 *      the left, student email + Sign Out on the right.
 *   2. Main header bar (cream/white, sticky, hairline border, h-14/h-16) —
 *      page title + subtitle in serif on the left, theme/bell/avatar right.
 *
 * Sidebar (desktop, w-64): grouped nav with serif section labels, monochrome
 * icons, active state via `.nav-link-active` (left accent bar + primary text).
 */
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

  const groups = useMemo<NavGroup[]>(() => {
    const order: string[] = [];
    const map = new Map<string, NavItem[]>();
    for (const item of navItems) {
      const key = item.section ?? "";
      if (!map.has(key)) {
        map.set(key, []);
        order.push(key);
      }
      map.get(key)!.push(item);
    }
    return order.map((k) => ({ section: k, items: map.get(k)! }));
  }, [navItems]);

  function handleLogout() {
    logout();
    toast({ title: "Signed out", description: "You have been logged out successfully." });
    navigate("landing");
  }

  function handleNav(r: Route) {
    navigate(r);
    setSidebarOpen(false);
  }

  const initials = user?.fullname?.charAt(0)?.toUpperCase() || "U";
  const goHome = () => navigate(isAdmin ? "admin-dashboard" : "student-dashboard");

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="absolute inset-0 gradient-bg -z-10" />

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border z-40">
        <div className="h-16 flex items-center px-5 border-b border-border shrink-0">
          <SidebarBrand isAdmin={isAdmin} onHome={goHome} />
        </div>
        <NavList groups={groups} activeRoute={route} onNav={handleNav} />
        <SidebarFoot fullname={user?.fullname} email={user?.email} initials={initials} onSignOut={handleLogout} />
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
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-card border-r border-border z-50 lg:hidden flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-5 border-b border-border shrink-0">
                <SidebarBrand isAdmin={isAdmin} onHome={goHome} />
                <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <NavList groups={groups} activeRoute={route} onNav={handleNav} onClose={() => setSidebarOpen(false)} />
              <SidebarFoot fullname={user?.fullname} email={user?.email} initials={initials} onSignOut={handleLogout} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Two-tier institutional header */}
        <header className="sticky top-0 z-30 w-full">
          {/* Tier 1 — utility strip */}
          <div className="topbar-gradient text-white">
            <div className="flex h-8 items-center justify-between px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[0.6875rem] font-medium tracking-wide truncate">
                  Office of Admissions &amp; Guidance
                </span>
                <span className="hidden sm:inline text-white/40">·</span>
                <span className="hidden sm:inline text-[0.6875rem] text-white/80 truncate">
                  Manila, Philippines
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden md:inline text-[0.6875rem] text-white/85 truncate max-w-[16rem]">
                  {user?.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[0.6875rem] font-medium text-white/90 hover:text-white underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Tier 2 — main header bar */}
          <div className="h-14 lg:h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden -ml-2"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div className="min-w-0">
                <h1 className="font-display text-lg lg:text-xl font-semibold leading-tight text-foreground tracking-tight truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate hidden sm:block">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground hover:bg-secondary"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                title="Toggle theme"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="w-[1.0625rem] h-[1.0625rem]" /> : <Moon className="w-[1.0625rem] h-[1.0625rem]" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-foreground hover:bg-secondary"
                onClick={() => navigate(isAdmin ? "admin-logs" : "student-notifications")}
                aria-label="Notifications"
              >
                <Bell className="w-[1.0625rem] h-[1.0625rem]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
              </Button>
              <button
                type="button"
                onClick={() => navigate(isAdmin ? "admin-dashboard" : "student-profile")}
                className="ml-1 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/50"
                aria-label="My account"
              >
                <Avatar className="w-8 h-8 rounded-md cursor-pointer ring-1 ring-border">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium rounded-md">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-border bg-card/50">
          <div className="px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">PathOptima</span>
            <span className="text-center">
              College Program Guidance for Senior High School · Aligned with CHED-recognized programs
            </span>
            <span className="hidden sm:inline">© {new Date().getFullYear()}</span>
          </div>
        </footer>
      </div>

      {/* Floating Guidance Assistant — bottom-right, on every authenticated page */}
      <ChatWidget />
    </div>
  );
}
