"use client";

import { motion } from "framer-motion";
import { Brain, GraduationCap, Sparkles, TrendingUp, Users, Shield, ArrowRight, BarChart3, FileText, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";

export function LandingPage() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);

  const features = [
    {
      icon: Brain,
      title: "Decision Tree ML Engine",
      description: "Powered by a CART decision tree classifier trained on 600+ historical student records to predict optimal college programs.",
      gradient: "from-violet-500 to-purple-600",
    },
    {
      icon: TrendingUp,
      title: "Confidence Scoring",
      description: "Get top-5 program recommendations with confidence percentages, decision paths, and detailed explanations.",
      gradient: "from-blue-500 to-indigo-600",
    },
    {
      icon: FileText,
      title: "Transcript Analysis",
      description: "Upload PDF or image transcripts. We extract subjects, grades, GWA, and track automatically.",
      gradient: "from-purple-500 to-pink-600",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Comprehensive analytics for administrators: track distributions, recommendation stats, model accuracy.",
      gradient: "from-indigo-500 to-violet-600",
    },
    {
      icon: Users,
      title: "Role-Based Access",
      description: "Dedicated portals for students, guidance counselors, and school administrators with granular permissions.",
      gradient: "from-fuchsia-500 to-purple-600",
    },
    {
      icon: Shield,
      title: "AI Explainability",
      description: "Every recommendation shows why it was chosen, decision tree rules, strengths, weaknesses, and matching track.",
      gradient: "from-violet-500 to-blue-600",
    },
  ];

  const stats = [
    { label: "Training Records", value: "600+" },
    { label: "College Programs", value: "34" },
    { label: "SHS Tracks", value: "5" },
    { label: "Model Accuracy", value: "92%" },
  ];

  const tracks = ["STEM", "ABM", "HUMSS", "TVL", "GAS"];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 topbar-gradient border-b border-white/10 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg text-white drop-shadow-sm">PathOptima</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
            <a href="#how" className="text-white/80 hover:text-white transition-colors">How It Works</a>
            <a href="#tracks" className="text-white/80 hover:text-white transition-colors">Tracks</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button onClick={() => navigate(user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard")} className="bg-white text-[#95271D] hover:bg-white/90 font-semibold">
                Go to Dashboard <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" className="text-white hover:bg-white/15 hover:text-white" onClick={() => navigate("login")}>Sign In</Button>
                <Button onClick={() => navigate("register")} className="bg-white text-[#95271D] hover:bg-white/90 font-semibold">
                  Get Started <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden flex-1">
        <div className="absolute inset-0 gradient-bg" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1s" }} />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge className="mb-6 glass border-purple-300/40 text-purple-700 dark:text-purple-300">
              <Sparkles className="w-3 h-3 mr-1" /> AI-Powered Decision Support System
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              Find Your Perfect
              <br />
              <span className="gradient-text">College Program</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              PathOptima uses a Decision Tree Machine Learning model to analyze your Senior High School
              academic performance and track alignment, recommending the most suitable college degree programs.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("register")}
                className="gradient-primary text-white hover:opacity-90 text-base px-8 h-12"
              >
                <GraduationCap className="w-5 h-5 mr-2" /> Start Your Journey
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("login")}
                className="glass border-purple-300/40 hover:bg-purple-50 dark:hover:bg-purple-950/30 text-base px-8 h-12"
              >
                Sign In
              </Button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
          >
            {stats.map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-6 text-center card-shadow">
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-background/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need to Decide Your Future</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete decision support system combining machine learning, academic analytics, and intuitive design.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Card className="glass border-white/30 card-shadow hover:card-shadow-lg transition-all duration-300 h-full group">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <f.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">How It Works</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">From Grades to Guidance in 4 Steps</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: "Register & Complete Profile", desc: "Create your account and enter your SHS track, school, and graduation year." },
              { step: "02", title: "Upload Transcript or Enter Grades", desc: "Upload a PDF/image transcript or manually input your subject grades and GWA." },
              { step: "03", title: "AI Analyzes & Predicts", desc: "Our Decision Tree model processes your data and generates recommendations with confidence scores." },
              { step: "04", title: "Explore & Download Report", desc: "View top programs, decision paths, careers, and download a PDF recommendation report." },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="relative"
              >
                <Card className="glass border-white/30 card-shadow h-full">
                  <CardContent className="p-6">
                    <div className="text-4xl font-bold gradient-text mb-3">{s.step}</div>
                    <h3 className="font-semibold mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </CardContent>
                </Card>
                {i < 3 && (
                  <ArrowRight className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400/60" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section id="tracks" className="py-20 bg-background/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Supported Tracks</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">All SHS Academic Tracks</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              PathOptima supports all five Senior High School academic tracks with tailored recommendations.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {tracks.map((t, i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
              >
                <Card className="glass border-white/30 card-shadow hover:card-shadow-lg transition-all text-center">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl mx-auto mb-3 bg-gradient-to-br ${
                      ["from-violet-500 to-purple-600", "from-blue-500 to-indigo-600", "from-pink-500 to-rose-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600"][i]
                    } flex items-center justify-center`}>
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div className="font-semibold">{t}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="glass-strong border-purple-200/40 card-shadow-lg overflow-hidden relative">
            <div className="absolute inset-0 gradient-bg opacity-50" />
            <CardContent className="p-10 sm:p-14 text-center relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Discover Your Path?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join PathOptima today and let our AI-powered system guide you to the college program that best fits your strengths and aspirations.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" onClick={() => navigate("register")} className="gradient-primary text-white hover:opacity-90 text-base px-8 h-12">
                  Create Free Account <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("login")} className="glass border-purple-300/40 text-base px-8 h-12">
                  Demo Login
                </Button>
              </div>
              <div className="mt-6 text-xs text-muted-foreground">
                Demo: <span className="font-mono">student@pathoptima.edu</span> / <span className="font-mono">student123</span>
                <span className="mx-2">·</span>
                <span className="font-mono">admin@pathoptima.edu</span> / <span className="font-mono">admin123</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-md gradient-primary flex items-center justify-center">
              <GraduationCap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold gradient-text">PathOptima</span>
          </div>
          <p>A Machine Learning Framework for Identifying Optimal College Programs</p>
          <p className="mt-1 text-xs">Decision Support System · Senior High School Track Alignment · ISO 25010 Compliant</p>
        </div>
      </footer>
    </div>
  );
}
