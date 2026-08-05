"use client";

import { motion } from "framer-motion";
import { TrendingUp, Users, Shield, ArrowRight, BarChart3, FileText, BookOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import CardNav, { type CardNavItem } from "@/components/react-bits/card-nav";

export function LandingPage() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);

  const features = [
    {
      icon: Layers,
      title: "Track-Aligned Recommendations",
      description: "Recommendations are matched against your SHS track (STEM, ABM, HUMSS, TVL, GAS) and the subjects you've taken.",
    },
    {
      icon: TrendingUp,
      title: "Confidence & Reasoning",
      description: "Every suggested program comes with a confidence score, the decision path, and a plain-language explanation.",
    },
    {
      icon: FileText,
      title: "Transcript Analysis",
      description: "Upload a PDF or image transcript and we extract subjects, grades, and GWA automatically.",
    },
    {
      icon: BarChart3,
      title: "Analytics for Advisers",
      description: "Administrators and guidance counselors get dashboards on student distributions, program demand, and model accuracy.",
    },
    {
      icon: Users,
      title: "Roles for Everyone",
      description: "Separate portals for students, guidance counselors, and school administrators with appropriate access.",
    },
    {
      icon: Shield,
      title: "Explainable Results",
      description: "Each recommendation lists your strengths, areas for improvement, and the matching track so you understand the 'why'.",
    },
  ];

  const stats = [
    { label: "CHED-Aligned Programs", value: "99" },
    { label: "SHS Tracks Supported", value: "5" },
    { label: "5-Stage CHED Framework", value: "v1.0" },
    { label: "Cross-Validated Accuracy", value: "92%" },
  ];

  const tracks = [
    { code: "STEM", desc: "Science, Technology, Engineering, Mathematics" },
    { code: "ABM", desc: "Accountancy, Business, and Management" },
    { code: "HUMSS", desc: "Humanities and Social Sciences" },
    { code: "TVL", desc: "Technical-Vocational-Livelihood" },
    { code: "GAS", desc: "General Academic Strand" },
  ];

  // CardNav items — three cards shown when the hamburger expands.
  const navItems: CardNavItem[] = [
    {
      label: "Explore",
      bgColor: "#1B1722",
      textColor: "#fff",
      links: [
        { label: "Features", ariaLabel: "View features", href: "#features" },
        { label: "How It Works", ariaLabel: "How it works", href: "#how" },
        { label: "Tracks", ariaLabel: "Supported tracks", href: "#tracks" },
      ],
    },
    {
      label: "Account",
      bgColor: "#95271D",
      textColor: "#fff",
      links: user
        ? [
            { label: "Dashboard", ariaLabel: "Go to dashboard", onClick: () => navigate(user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard") },
            { label: "Sign Out", ariaLabel: "Sign out", onClick: () => navigate("landing") },
          ]
        : [
            { label: "Sign In", ariaLabel: "Sign in", onClick: () => navigate("login") },
            { label: "Register", ariaLabel: "Create an account", onClick: () => navigate("register") },
            { label: "Demo Login", ariaLabel: "Try the demo", onClick: () => navigate("login") },
          ],
    },
    {
      label: "Tracks",
      bgColor: "#2F293A",
      textColor: "#fff",
      links: [
        { label: "STEM", ariaLabel: "Science, Technology, Engineering, Mathematics", href: "#tracks" },
        { label: "ABM", ariaLabel: "Accountancy, Business, and Management", href: "#tracks" },
        { label: "HUMSS", ariaLabel: "Humanities and Social Sciences", href: "#tracks" },
        { label: "TVL", ariaLabel: "Technical-Vocational-Livelihood", href: "#tracks" },
        { label: "GAS", ariaLabel: "General Academic Strand", href: "#tracks" },
      ],
    },
  ];

  const ctaLabel = user ? "Dashboard" : "Get Started";
  const onCtaClick = user
    ? () => navigate(user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard")
    : () => navigate("register");

  return (
    <div className="min-h-screen flex flex-col">
      {/* Floating Card Nav (React Bits) */}
      <CardNav
        logo="/logo.png"
        logoAlt="PathOptima logo"
        items={navItems}
        baseColor="#ffffff"
        menuColor="#95271D"
        buttonBgColor="#95271D"
        buttonTextColor="#ffffff"
        ctaLabel={ctaLabel}
        onCtaClick={onCtaClick}
        ease="power3.out"
      />

      {/* Hero */}
      <section className="relative overflow-hidden flex-1">
        <div className="absolute inset-0 gradient-bg" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-32 pb-20 lg:pt-44 lg:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge variant="secondary" className="mb-6">
              College Program Guidance for Senior High School
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6 text-foreground">
              Find Your Perfect
              <br />
              <span className="gradient-text">College Program</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              PathOptima helps Filipino senior high school students identify college programs that match their track, subjects, and strengths — aligned with CHED-recognized degree programs.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("register")}
                className="gradient-primary text-white text-base px-8 h-12"
              >
                Start Your Journey
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("login")}
                className="text-base px-8 h-12"
              >
                Sign In
              </Button>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-6 text-center card-shadow">
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-background/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">Everything You Need to Decide Your Future</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A complete guidance system combining track-aligned recommendations, transcript analysis, and academic analytics.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Card key={i} className="glass card-shadow hover:card-shadow-lg transition-shadow h-full">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">How It Works</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">From Grades to Guidance in 4 Steps</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { step: "01", title: "Register & Complete Profile", desc: "Create your account and enter your SHS track, school, and graduation year." },
              { step: "02", title: "Enter Grades or Upload Transcript", desc: "Manually enter your subject grades and GWA, or upload a PDF or image transcript for automatic extraction." },
              { step: "03", title: "Get Your Program Recommendation", desc: "PathOptima matches your record against CHED-aligned programs and returns ranked recommendations with confidence scores." },
              { step: "04", title: "Explore Careers & Download Report", desc: "Review suggested programs, decision paths, and career options, then download a PDF recommendation report." },
            ].map((s, i) => (
              <div key={i} className="relative">
                <Card className="glass card-shadow h-full">
                  <CardContent className="p-6">
                    <div className="text-4xl font-bold text-primary mb-3">{s.step}</div>
                    <h3 className="font-semibold mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </CardContent>
                </Card>
                {i < 3 && (
                  <ArrowRight className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section id="tracks" className="py-20 bg-background/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Supported Tracks</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">All SHS Academic Tracks</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              PathOptima supports all five Senior High School academic tracks with tailored recommendations.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {tracks.map((t) => (
              <Card key={t.code} className="glass card-shadow hover:card-shadow-lg transition-shadow text-center">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mx-auto mb-3">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="font-semibold">{t.code}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.desc}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="glass-strong card-shadow-lg">
            <CardContent className="p-10 sm:p-14 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">Ready to discover your path?</h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Create your PathOptima account to receive track-aligned, CHED-recognized college program recommendations tailored to your academic record.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" onClick={() => navigate("register")} className="gradient-primary text-white text-base px-8 h-12">
                  Create Free Account <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("login")} className="text-base px-8 h-12">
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
            <img
              src="/logo.png"
              alt="PathOptima logo"
              width={24}
              height={24}
              className="h-6 w-6 rounded-md object-contain"
            />
            <span className="font-semibold text-foreground">PathOptima</span>
          </div>
          <p>PathOptima · College Program Guidance for Senior High School</p>
          <p className="mt-1 text-xs">Aligned with Philippine SHS tracks and CHED-recognized programs · Decision Support System</p>
        </div>
      </footer>
    </div>
  );
}
