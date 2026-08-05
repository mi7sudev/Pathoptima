"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";

type NavLink = {
  label: string;
  href: string;
};

const PRIMARY_NAV: NavLink[] = [
  { label: "Programs", href: "#programs" },
  { label: "How It Works", href: "#process" },
  { label: "Tracks", href: "#tracks" },
  { label: "About", href: "#about" },
];

const UTILITY_LEFT: NavLink[] = [
  { label: "For Students", href: "#students" },
  { label: "For Counselors", href: "#counselors" },
  { label: "For Parents", href: "#parents" },
];

/**
 * SiteHeader — institutional topbar for the PathOptima frontpage.
 *
 * Structure:
 *   1. Utility strip (thin deep-red `topbar-gradient` bar with white text)
 *      — audience links on the left, contact + Sign In on the right.
 *   2. Main header bar (cream/white, sticky, full-width, hairline bottom border)
 *      — logo + serif wordmark on the left, primary nav in the center,
 *      auth-aware "Apply" / "Dashboard" button on the right.
 *   3. Mobile: hamburger toggles a full-width dropdown panel.
 */
export function SiteHeader() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [mobileOpen, setMobileOpen] = useState(false);

  const goToDashboard = () => {
    navigate(user?.role === "ADMIN" ? "admin-dashboard" : "student-dashboard");
  };

  const handleSignOut = () => {
    logout();
    navigate("landing");
  };

  const handleAnchor = (href: string) => {
    setMobileOpen(false);
    if (typeof document !== "undefined" && href.startsWith("#")) {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Utility strip */}
      <div className="topbar-gradient text-primary-foreground">
        <div className="container mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <nav aria-label="Audience" className="hidden items-center gap-5 sm:flex">
            {UTILITY_LEFT.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="utility-link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchor(l.href);
                }}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4 sm:gap-6">
            <a
              href="mailto:guidance@pathoptima.edu"
              className="utility-link hidden sm:inline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
            >
              guidance@pathoptima.edu
            </a>
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="utility-link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("login")}
                className="utility-link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main header bar */}
      <div className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 lg:h-18">
          {/* Logo + serif wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleAnchor("#top");
            }}
            className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/50"
            aria-label="PathOptima — home"
          >
            <img
              src="/logo.png"
              alt="PathOptima logo"
              width={48}
              height={48}
              className="h-12 w-12 rounded-md object-contain"
            />
            <span className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              PathOptima
            </span>
          </a>

          {/* Primary nav — desktop */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 md:flex"
          >
            {PRIMARY_NAV.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchor(l.href);
                }}
                className="header-nav-link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/50"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA — desktop */}
          <div className="hidden md:block">
            {user ? (
              <Button
                onClick={goToDashboard}
                className="gradient-primary h-10 px-5 text-sm font-semibold text-white"
              >
                Dashboard
              </Button>
            ) : (
              <Button
                onClick={() => navigate("register")}
                className="gradient-primary h-10 px-5 text-sm font-semibold text-white"
              >
                Apply
              </Button>
            )}
          </div>

          {/* Hamburger — mobile */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/50 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile dropdown panel */}
        {mobileOpen && (
          <div
            id="mobile-nav"
            className="border-t border-border bg-background md:hidden"
          >
            <nav
              aria-label="Mobile primary"
              className="container mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {PRIMARY_NAV.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchor(l.href);
                  }}
                  className="rounded-md px-2 py-2.5 text-base font-medium text-foreground hover:bg-accent"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                {user ? (
                  <>
                    <Button
                      onClick={() => {
                        setMobileOpen(false);
                        goToDashboard();
                      }}
                      className="gradient-primary h-10 w-full text-sm font-semibold text-white"
                    >
                      Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMobileOpen(false);
                        handleSignOut();
                      }}
                      className="h-10 w-full text-sm font-medium"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        setMobileOpen(false);
                        navigate("register");
                      }}
                      className="gradient-primary h-10 w-full text-sm font-semibold text-white"
                    >
                      Apply
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate("login");
                      }}
                      className="h-10 w-full text-sm font-medium"
                    >
                      Sign In
                    </Button>
                  </>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                {UTILITY_LEFT.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleAnchor(l.href);
                    }}
                    className="hover:text-primary"
                  >
                    {l.label}
                  </a>
                ))}
                <a
                  href="mailto:guidance@pathoptima.edu"
                  className="hover:text-primary"
                >
                  guidance@pathoptima.edu
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
