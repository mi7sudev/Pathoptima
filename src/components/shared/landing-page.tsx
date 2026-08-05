"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  Compass,
  Building2,
  ClipboardCheck,
  FileText,
  LineChart,
  BookOpen,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { SiteHeader } from "@/components/shared/site-header";

type FieldGroup = {
  field: string;
  count: number;
  sample: string[];
};

const FIELDS: FieldGroup[] = [
  { field: "Engineering", count: 17, sample: ["BS Civil Engineering", "BS Mechanical Engineering", "BS Electrical Engineering", "BS Chemical Engineering"] },
  { field: "Computing & IT", count: 3, sample: ["BS Computer Science", "BS Information Systems", "BS Information Technology"] },
  { field: "Natural Sciences", count: 11, sample: ["BS Biology", "BS Chemistry", "BS Physics", "BS Mathematics"] },
  { field: "Health Sciences", count: 11, sample: ["BS Nursing", "BS Pharmacy", "BS Medical Technology", "BS Physical Therapy"] },
  { field: "Agriculture & Environment", count: 6, sample: ["BS Agriculture", "BS Forestry", "BS Environmental Science"] },
  { field: "Business & Management", count: 15, sample: ["BS Accountancy", "BS Business Administration", "BS Marketing", "BS Hospitality Management"] },
  { field: "Humanities & Social Sciences", count: 18, sample: ["AB Communication", "AB Political Science", "AB Psychology", "AB English"] },
  { field: "Education", count: 3, sample: ["BSEd Secondary Education", "BECd Elementary Education", "BPEd Physical Education"] },
  { field: "Maritime", count: 2, sample: ["BS Marine Transportation", "BS Marine Engineering"] },
  { field: "Public Service", count: 5, sample: ["BS Criminology", "BS Social Work", "BS Public Administration"] },
];

const TRACKS = [
  { code: "STEM", name: "Science, Technology, Engineering, and Mathematics" },
  { code: "ABM", name: "Accountancy, Business, and Management" },
  { code: "HUMSS", name: "Humanities and Social Sciences" },
  { code: "TVL", name: "Technical-Vocational-Livelihood" },
  { code: "GAS", name: "General Academic Strand" },
];

const STATS = [
  { value: "99", label: "CHED-Aligned Programs" },
  { value: "5", label: "SHS Tracks Supported" },
  { value: "5-Stage", label: "CHED Framework" },
  { value: "92%", label: "Cross-Validated Accuracy" },
];

const AUDIENCES = [
  {
    id: "students",
    icon: GraduationCap,
    title: "Students",
    description:
      "Senior high school students can complete an academic profile, upload transcripts, and receive track-aligned college program recommendations with confidence scores and clear reasoning.",
    cta: "Explore programs",
    href: "#programs",
  },
  {
    id: "counselors",
    icon: Compass,
    title: "Guidance Counselors",
    description:
      "Counselors gain a structured recommendation workspace, CHED-compliance references, and decision-path explanations to support one-on-one advising sessions with students.",
    cta: "Read the methodology",
    href: "#process",
  },
  {
    id: "parents",
    icon: Building2,
    title: "School Administrators",
    description:
      "Administrators and parents overseeing a student's journey access aggregate analytics on program demand, track distributions, and recommendation accuracy across the institution.",
    cta: "View portal access",
    href: "#about",
  },
];

const PROCESS_STEPS = [
  {
    n: "01",
    title: "Register & Build Profile",
    desc: "Create an account and enter your SHS track, school, and graduation year to establish an academic baseline.",
  },
  {
    n: "02",
    title: "Record Grades or Upload Transcript",
    desc: "Enter subject grades and GWA manually, or upload a PDF or image transcript for automatic extraction.",
  },
  {
    n: "03",
    title: "Receive Track-Aligned Recommendation",
    desc: "PathOptima matches your record against 99 CHED-aligned programs and returns ranked recommendations with confidence and reasoning.",
  },
  {
    n: "04",
    title: "Review Career Paths & Export Report",
    desc: "Inspect suggested programs, decision paths, and career outcomes, then download a printable recommendation report.",
  },
];

export function LandingPage() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);

  const goToDashboard = () => {
    navigate(user?.role === "ADMIN" ? "admin-dashboard" : "student-dashboard");
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero banner */}
        <section className="university-hero relative overflow-hidden">
          <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl"
            >
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFE5BF]/90">
                Office of Admissions &amp; Guidance
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#FFFAF3] sm:text-5xl lg:text-6xl">
                Chart a deliberate path to the right college program.
              </h1>
              <span className="hero-rule mt-6" aria-hidden="true" />
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#FFFAF3]/88 sm:text-lg">
                PathOptima is an academic guidance portal that helps Filipino
                senior high school students identify CHED-recognized college
                programs aligned with their track, subjects, and strengths —
                with clear reasoning behind every recommendation.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                {user ? (
                  <Button
                    size="lg"
                    onClick={goToDashboard}
                    className="h-12 bg-[#FFFAF3] px-7 text-sm font-semibold text-[#95271D] shadow-sm hover:bg-[#FFE5BF]"
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    onClick={() => navigate("register")}
                    className="h-12 bg-[#FFFAF3] px-7 text-sm font-semibold text-[#95271D] shadow-sm hover:bg-[#FFE5BF]"
                  >
                    Start Your Application
                  </Button>
                )}
                <a
                  href="#programs"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .querySelector("#programs")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#FFFAF3]/35 px-7 text-sm font-semibold text-[#FFFAF3] transition-colors hover:bg-[#FFFAF3]/10"
                >
                  Explore Programs
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Institutional stats strip */}
        <section aria-label="At a glance" className="border-b border-border bg-secondary/60">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 divide-x divide-border lg:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="px-4 py-7 text-center sm:py-9">
                  <dd className="stat-value text-3xl sm:text-4xl lg:text-5xl">
                    {s.value}
                  </dd>
                  <dt className="mt-2 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground sm:text-sm">
                    {s.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Information for — audience segmentation */}
        <section aria-label="Information for" className="py-16 lg:py-24">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow-strong mb-2">Information for</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Resources for every member of the academic community.
              </h2>
              <p className="mt-3 text-muted-foreground">
                PathOptima serves three audiences with tailored tools, portals,
                and references.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {AUDIENCES.map((a) => (
                <a
                  key={a.id}
                  id={a.id}
                  className="group flex scroll-mt-32 flex-col rounded-lg border border-border bg-card p-7 transition-shadow hover:card-shadow"
                  href={a.href}
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .querySelector(a.href)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  <span className="icon-tile mb-5 h-11 w-11">
                    <a.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    {a.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {a.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors group-hover:text-primary/80">
                    {a.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Academic Programs — catalog */}
        <section
          id="programs"
          aria-label="Academic Programs"
          className="scroll-mt-32 border-y border-border bg-background py-16 lg:py-24"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow-strong mb-2">Academic Programs</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                A catalog of 99 CHED-aligned degree programs.
              </h2>
              <p className="mt-3 text-muted-foreground">
                Programs are organized by field of study. Each entry maps to one
                or more Senior High School tracks under the CHED track-strand
                framework.
              </p>
            </div>

            <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {FIELDS.map((f) => (
                <div key={f.field} className="border-t border-border pt-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      {f.field}
                    </h3>
                    <span className="font-display text-sm font-semibold text-primary">
                      {f.count}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {f.sample.map((p) => (
                      <li
                        key={p}
                        className="text-sm leading-relaxed text-muted-foreground"
                      >
                        {p}
                      </li>
                    ))}
                    {f.count > f.sample.length && (
                      <li className="pt-1 text-xs italic text-muted-foreground/80">
                        + {f.count - f.sample.length} more in this field
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <p className="text-sm text-muted-foreground">
                Full program directory, including CMO references and curriculum
                mappings, is available in the CHED Compliance portal.
              </p>
              <a
                href="#"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline hover:underline-offset-4"
              >
                View all 99 programs
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* SHS Tracks — academic table */}
        <section
          id="tracks"
          aria-label="Senior High School Tracks"
          className="scroll-mt-32 py-16 lg:py-24"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <p className="eyebrow-strong mb-2">Senior High School Tracks</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Five DepEd academic tracks, fully supported.
                </h2>
                <p className="mt-3 text-muted-foreground">
                  PathOptima recognizes all five SHS academic tracks and strands
                  defined by the Department of Education. Recommendations honor
                  each track&apos;s alignment with CHED-recognized degree
                  programs.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Aligned with DepEd SHS tracks and CHED CMOs
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <table className="w-full">
                  <thead className="bg-secondary/70">
                    <tr className="border-b border-border text-left">
                      <th
                        scope="col"
                        className="w-28 px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                      >
                        Code
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                      >
                        Full track name
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {TRACKS.map((t) => (
                      <tr
                        key={t.code}
                        className="border-b border-border/70 last:border-b-0"
                      >
                        <td className="px-5 py-3.5 font-display text-sm font-semibold text-primary">
                          {t.code}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-foreground">
                          {t.name}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* The Admission & Guidance Process — academic timeline */}
        <section
          id="process"
          aria-label="The Admission and Guidance Process"
          className="scroll-mt-32 border-y border-border bg-background py-16 lg:py-24"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow-strong mb-2">How It Works</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                The admission &amp; guidance process.
              </h2>
              <p className="mt-3 text-muted-foreground">
                A four-step process from registration to a printable
                recommendation report.
              </p>
            </div>

            <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
              <span
                aria-hidden="true"
                className="absolute left-0 top-3 hidden h-px w-full bg-border md:block"
              />
              {PROCESS_STEPS.map((s) => (
                <li key={s.n} className="relative">
                  <div className="flex items-center gap-3 md:block">
                    <span className="process-numeral inline-flex h-12 w-12 items-center justify-center rounded-md border border-border bg-card text-2xl">
                      {s.n}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden h-px w-8 bg-primary md:mt-4 md:block"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {s.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* About band — institutional description + inline CTA */}
        <section
          id="about"
          aria-label="About PathOptima"
          className="scroll-mt-32 py-16 lg:py-20"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <p className="eyebrow-strong mb-2">About</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  A guidance system grounded in CHED&apos;s policy framework.
                </h2>
                <div className="mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-muted-foreground">
                  <p>
                    PathOptima operationalizes the Commission on Higher
                    Education&apos;s Outcomes-Based Education, Philippine
                    Qualifications Framework, General Education, and SHS
                    track-strand mapping policies into an auditable five-stage
                    recommendation methodology.
                  </p>
                  <p>
                    The system blends machine-learning predictions (60% weight)
                    with a structured CHED-framework score (40% weight) and
                    applies a hard penalty when a student&apos;s SHS track is
                    ineligible for a given program under CHED&apos;s
                    track-strand rules.
                  </p>
                </div>
              </div>

              <aside className="rounded-lg border border-border bg-card p-7">
                <div className="flex items-center gap-2 text-primary">
                  <ClipboardCheck className="h-5 w-5" />
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Visit the Guidance Portal
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Sign in to complete your academic profile, generate
                  recommendations, and download a printable report for your
                  advising session.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-foreground">
                  <li className="flex items-start gap-2">
                    <FileText className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Transcript upload &amp; automatic GWA extraction</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <LineChart className="mt-0.5 h-4 w-4 text-primary" />
                    <span>Confidence-scored program rankings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ClipboardCheck className="mt-0.5 h-4 w-4 text-primary" />
                    <span>CHED compliance &amp; decision-path transparency</span>
                  </li>
                </ul>
                <div className="mt-6 flex flex-col gap-2">
                  {user ? (
                    <Button
                      onClick={goToDashboard}
                      className="gradient-primary h-10 w-full text-sm font-semibold text-white"
                    >
                      Go to Dashboard
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={() => navigate("register")}
                        className="gradient-primary h-10 w-full text-sm font-semibold text-white"
                      >
                        Create an Account
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate("login")}
                        className="h-10 w-full text-sm font-medium"
                      >
                        Sign In
                      </Button>
                    </>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* Footer — dense 4-column institutional */}
      <footer className="mt-auto border-t border-border bg-secondary/40">
        <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Col 1 — institutional description */}
            <div>
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="PathOptima logo"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-md object-contain"
                />
                <span className="font-display text-xl font-semibold text-foreground">
                  PathOptima
                </span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                An academic guidance portal that matches Filipino senior high
                school students with CHED-recognized college programs.
              </p>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground/85">
                Office of Admissions &amp; Guidance
                <br />
                Manila, Philippines
              </p>
              <a
                href="mailto:guidance@pathoptima.edu"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline hover:underline-offset-4"
              >
                <Mail className="h-3.5 w-3.5" />
                guidance@pathoptima.edu
              </a>
            </div>

            {/* Col 2 — Academics */}
            <nav aria-label="Academics">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
                Academics
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  { label: "Programs", href: "#programs" },
                  { label: "SHS Tracks", href: "#tracks" },
                  { label: "CHED Compliance", href: "#" },
                  { label: "Curriculum & Pedagogy", href: "#" },
                ].map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      onClick={(e) => {
                        if (l.href.startsWith("#")) {
                          e.preventDefault();
                          document
                            .querySelector(l.href)
                            ?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }}
                      className="footer-link"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Col 3 — Portals */}
            <nav aria-label="Portals">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
                Portals
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("login")}
                    className="footer-link text-left"
                  >
                    Student Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("login")}
                    className="footer-link text-left"
                  >
                    Counselor Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("login")}
                    className="footer-link text-left"
                  >
                    Administrator Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("login")}
                    className="footer-link text-left"
                  >
                    Sign In
                  </button>
                </li>
              </ul>
            </nav>

            {/* Col 4 — About */}
            <nav aria-label="About">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
                About
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  { label: "How It Works", href: "#process" },
                  { label: "Features", href: "#about" },
                  { label: "Methodology", href: "#about" },
                  { label: "Contact", href: "mailto:guidance@pathoptima.edu" },
                ].map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      onClick={(e) => {
                        if (l.href.startsWith("#")) {
                          e.preventDefault();
                          document
                            .querySelector(l.href)
                            ?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }}
                      className="footer-link"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 border-t border-border pt-6">
            <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>
                &copy; {new Date().getFullYear()} PathOptima. Aligned with
                CHED-recognized programs and DepEd SHS tracks.
              </p>
              <p className="font-mono">
                Demo: student@pathoptima.edu / student123 &middot;
                admin@pathoptima.edu / admin123
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
