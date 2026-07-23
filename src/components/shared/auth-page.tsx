"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Mail, Lock, ArrowRight, ArrowLeft, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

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
      toast({ title: isRegister ? "Account created!" : "Welcome back!", description: `Logged in as ${data.user.email}` });
      navigate(data.user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard");
    } catch (err: any) {
      toast({ title: "Authentication failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function fillDemo(role: "student" | "admin") {
    if (role === "student") {
      setForm({ fullname: "", email: "student@pathoptima.edu", password: "student123" });
    } else {
      setForm({ fullname: "", email: "admin@pathoptima.edu", password: "admin123" });
    }
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 gradient-bg" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1s" }} />

      <header className="relative z-10 h-16 flex items-center px-4 sm:px-6">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 relative z-10 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card className="glass-strong border-white/40 card-shadow-lg">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 glow-purple">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-2xl font-bold">
                  {isRegister ? "Create Your Account" : "Welcome Back"}
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {isRegister
                    ? "Start your journey to finding the perfect college program"
                    : "Sign in to access your PathOptima dashboard"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegister && (
                  <div className="space-y-2">
                    <Label htmlFor="fullname">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="fullname"
                        placeholder="Juan Dela Cruz"
                        value={form.fullname}
                        onChange={(e) => setForm({ ...form, fullname: e.target.value })}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@school.edu"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="pl-9"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="pl-9"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-primary text-white hover:opacity-90 h-11"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Please wait...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      {isRegister ? "Create Account" : "Sign In"}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                {isRegister ? (
                  <>
                    Already have an account?{" "}
                    <button onClick={() => navigate("login")} className="text-purple-600 dark:text-purple-400 font-medium hover:underline">
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    Don&apos;t have an account?{" "}
                    <button onClick={() => navigate("register")} className="text-purple-600 dark:text-purple-400 font-medium hover:underline">
                      Register
                    </button>
                  </>
                )}
              </div>

              {!isRegister && (
                <div className="mt-6 pt-6 border-t border-border/60">
                  <div className="text-xs text-center text-muted-foreground mb-3 flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3" /> Try a demo account
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => fillDemo("student")} className="glass">
                      Student Demo
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => fillDemo("admin")} className="glass">
                      Admin Demo
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
