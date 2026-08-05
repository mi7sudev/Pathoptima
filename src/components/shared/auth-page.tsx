"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  User,
  ClipboardCheck,
  FileText,
  LineChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";
import {
  Reveal,
  MaskReveal,
  LineDraw,
} from "@/components/shared/scroll-anim";

/**
 * AuthPage — university-style split-screen sign-in / registration.
 *
 * Layout: a two-column split on desktop (lg+). The LEFT column is a
 * deep-red `university-hero` panel with institutional messaging —
 * eyebrow, serif headline, cream hero-rule, supporting paragraph, and
 * three feature bullets with `icon-tile` accents. The RIGHT column is a
 * cream/white form panel with a serif heading, eyebrow, hairline rule,
 * labeled inputs, a solid deep-red primary action, a toggle link to the
 * opposite mode, and (on login only) a demo-accounts strip.
 *
 * On mobile the left panel collapses to a compact header above the form.
 *
 * All functionality preserved: apiFetch(`/api/auth/${mode}`), setAuth,
 * toast, navigate (admin-dashboard vs student-dashboard by role),
 * fillDemo, loading state, form state, validation.
 */
export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useRouterStore((s) => s.navigate);
  const setAuth = useAuthStore((s) => s.setAuth);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const isRegister = mode === "register";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: any }>(
        `/api/auth/${mode}`,
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );
      setAuth(data.token, data.user);
      toast({
        title: isRegister ? "Account created!" : "Welcome back!",
        description: `Logged in as ${data.user.email}`,
      });
      navigate(
        data.user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard"
      );
    } catch (err: any) {
      toast({
        title: "Authentication failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function fillDemo(role: "student" | "admin") {
    if (role === "student") {
      setForm({
        fullname: "",
        email: "student@pathoptima.edu",
        password: "student123",
      });
    } else {
      setForm({
        fullname: "",
        email: "admin@pathoptima.edu",
        password: "admin123",
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* ────────────────────────────────────────────────────────────────
          LEFT — institutional hero panel (deep-red, messaging)
          Hidden on small screens; compact header on tablet; full panel on lg+.
      ──────────────────────────────────────────────────────────────── */}
      <aside className="university-hero relative hidden flex-col justify-between overflow-hidden p-10 lg:flex lg:w-1/2 lg:p-14 xl:p-20">
        {/* Back-to-home link */}
        <button
          onClick={() => navigate("landing")}
          className="relative z-10 inline-flex items-center gap-2 text-sm font-medium text-[#FFFAF3]/80 transition-colors hover:text-[#FFE5BF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </button>

        <div className="relative z-10 max-w-md">
          <motion.p
            className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFE5BF]/90"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            Office of Admissions &amp; Guidance
          </motion.p>
          <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-[#FFFAF3] xl:text-5xl">
            <MaskReveal immediate delay={0.2}>
              {isRegister
                ? "Begin your academic guidance journey."
                : "Welcome back to your guidance portal."}
            </MaskReveal>
          </h2>
          <LineDraw
            className="hero-rule mt-6"
            immediate
            delay={0.5}
            duration={1.0}
          />
          <motion.p
            className="mt-6 max-w-sm text-base leading-relaxed text-[#FFFAF3]/85"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.65 }}
          >
            {isRegister
              ? "Create an account to build your academic profile, upload transcripts, and receive track-aligned college program recommendations with clear reasoning."
              : "Sign in to access your academic profile, transcript records, and CHED-aligned program recommendations."}
          </motion.p>

          {/* Feature bullets — institutional trust signals */}
          <motion.ul
            className="mt-9 space-y-3.5"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.8 }}
          >
            {[
              {
                icon: FileText,
                text: "Transcript upload & automatic GWA extraction",
              },
              {
                icon: LineChart,
                text: "Confidence-scored program rankings",
              },
              {
                icon: ClipboardCheck,
                text: "CHED compliance & decision-path transparency",
              },
            ].map((f) => (
              <li key={f.text} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#FFFAF3]/12">
                  <f.icon className="h-4 w-4 text-[#FFE5BF]" />
                </span>
                <span className="text-sm leading-relaxed text-[#FFFAF3]/90">
                  {f.text}
                </span>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Footnote */}
        <motion.p
          className="relative z-10 text-xs leading-relaxed text-[#FFFAF3]/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          Aligned with CHED-recognized programs and DepEd SHS tracks.
        </motion.p>
      </aside>

      {/* ────────────────────────────────────────────────────────────────
          RIGHT — form panel (cream/white, institutional)
      ──────────────────────────────────────────────────────────────── */}
      <main className="flex flex-1 flex-col lg:w-1/2">
        {/* Mobile back-to-home bar (visible only below lg) */}
        <header className="flex h-16 items-center px-4 sm:px-6 lg:hidden">
          <button
            onClick={() => navigate("landing")}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-16">
          <Reveal
            immediate
            y={28}
            duration={0.9}
            className="w-full max-w-md"
          >
            {/* Logo + wordmark */}
            <div className="mb-8 flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="PathOptima logo"
                width={48}
                height={48}
                className="h-12 w-12 rounded-md object-contain"
              />
              <span className="font-display text-xl font-semibold tracking-tight text-foreground">
                PathOptima
              </span>
            </div>

            {/* Heading block — eyebrow + serif H1 + hairline */}
            <p className="eyebrow-strong mb-2">
              {isRegister ? "Create Account" : "Sign In"}
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {isRegister ? "Begin your application." : "Access your portal."}
            </h1>
            <span
              aria-hidden="true"
              className="mt-5 block h-px w-16 bg-primary"
            />
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {isRegister
                ? "Create an account to start your college program guidance."
                : "Sign in to your PathOptima guidance dashboard."}
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="fullname" className="text-sm font-medium">
                    Full Name
                  </Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="fullname"
                      placeholder="Juan Dela Cruz"
                      value={form.fullname}
                      onChange={(e) =>
                        setForm({ ...form, fullname: e.target.value })
                      }
                      className="h-11 border-border bg-card pl-10"
                      required
                    />
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@school.edu"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="h-11 border-border bg-card pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="h-11 border-border bg-card pl-10"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="gradient-primary h-11 w-full text-sm font-semibold text-white"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Please wait...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isRegister ? "Create Account" : "Sign In"}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>

            {/* Toggle between modes */}
            <div className="mt-7 text-center text-sm text-muted-foreground">
              {isRegister ? (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => navigate("login")}
                    className="font-semibold text-primary hover:underline hover:underline-offset-4"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => navigate("register")}
                    className="font-semibold text-primary hover:underline hover:underline-offset-4"
                  >
                    Register
                  </button>
                </>
              )}
            </div>

            {/* Demo accounts — login only */}
            {!isRegister && (
              <div className="mt-8 border-t border-border pt-6">
                <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                  Try a demo account
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo("student")}
                    className="h-10 border-border bg-card text-sm font-medium hover:bg-secondary"
                  >
                    Student Demo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo("admin")}
                    className="h-10 border-border bg-card text-sm font-medium hover:bg-secondary"
                  >
                    Admin Demo
                  </Button>
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Footnote — mirrors landing footer bottom bar */}
        <footer className="border-t border-border px-4 py-4 sm:px-6">
          <p className="text-center text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} PathOptima &middot; Office of
            Admissions &amp; Guidance
          </p>
        </footer>
      </main>
    </div>
  );
}
