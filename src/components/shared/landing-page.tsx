"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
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
import {
  ScrollProgress,
  Reveal,
  StaggerGroup,
  StaggerItem,
  MaskReveal,
  LineDraw,
  Counter,
  HeroParallax,
} from "@/components/shared/scroll-anim";

type FieldGroup = {
  field: string;
  programs: string[];
};

/**
 * Complete catalog of 99 CHED-aligned degree programs, grouped by field.
 * Sourced from src/lib/ml/ched-data.ts (CHED_TRACK_ALIGNMENT).
 * Each program maps to one or more SHS tracks under the CHED framework.
 */
const FIELDS: FieldGroup[] = [
  {
    field: "Engineering",
    programs: [
      "BS Aeronautical Engineering",
      "BS Ceramic Engineering",
      "BS Chemical Engineering",
      "BS Civil Engineering",
      "BS Computer Engineering",
      "BS Electrical Engineering",
      "BS Electronics and Communications Engineering",
      "BS Geodetic Engineering",
      "BS Geological Engineering",
      "BS Industrial Engineering",
      "BS Marine Engineering",
      "BS Materials Engineering",
      "BS Mechanical Engineering",
      "BS Metallurgical Engineering",
      "BS Mining Engineering",
      "BS Petroleum Engineering",
      "BS Sanitary Engineering",
    ],
  },
  {
    field: "Architecture & Design",
    programs: [
      "BS Architecture",
      "BS Interior Design",
    ],
  },
  {
    field: "Computing & IT",
    programs: [
      "BS Computer Science",
      "BS Information Systems",
      "BS Information Technology",
    ],
  },
  {
    field: "Natural Sciences",
    programs: [
      "BS Applied Mathematics",
      "BS Applied Physics",
      "BS Biology",
      "BS Chemistry",
      "BS Environmental Science",
      "BS Forensic Science",
      "BS Geology",
      "BS Mathematics",
      "BS Molecular Biology",
      "BS Physics",
      "BS Statistics",
    ],
  },
  {
    field: "Health Sciences",
    programs: [
      "BS Medical Technology",
      "BS Midwifery",
      "BS Nursing",
      "BS Nutrition and Dietetics",
      "BS Occupational Therapy",
      "BS Pharmacy",
      "BS Physical Therapy",
      "BS Radiologic Technology",
      "BS Respiratory Therapy",
      "BS Speech-Language Pathology",
      "BS Sports Science",
    ],
  },
  {
    field: "Agriculture & Environment",
    programs: [
      "BS Agriculture",
      "BS Agribusiness",
      "BS Agroforestry",
      "BS Fisheries",
      "BS Food Technology",
      "BS Forestry",
    ],
  },
  {
    field: "Business & Management",
    programs: [
      "BS Accountancy",
      "BS Accounting Technology",
      "BS Business Administration",
      "BS Business Administration Major in Business Economics",
      "BS Business Administration Major in Financial Management",
      "BS Business Administration Major in Human Resource Development",
      "BS Business Administration Major in Marketing Management",
      "BS Business Administration Major in Operations Management",
      "BS Customs Administration",
      "BS Economics",
      "BS Entrepreneurship",
      "BS Hotel and Restaurant Management",
      "BS Office Administration",
      "BS Real Estate Management",
      "BS Tourism Management",
    ],
  },
  {
    field: "Humanities & Social Sciences",
    programs: [
      "AB Anthropology",
      "AB Broadcasting",
      "AB Communication",
      "AB Economics",
      "AB English",
      "AB Filipino",
      "AB History",
      "AB Islamic Studies",
      "AB Journalism",
      "AB Linguistics",
      "AB Literature",
      "AB Mass Communication",
      "AB Philosophy",
      "AB Political Science",
      "AB Psychology",
      "AB Sociology",
      "BS Development Communication",
      "BS Psychology",
    ],
  },
  {
    field: "Fine Arts & Information",
    programs: [
      "Bachelor of Fine Arts Major in Industrial Design",
      "Bachelor of Fine Arts Major in Painting",
      "Bachelor of Fine Arts Major in Sculpture",
      "Bachelor of Fine Arts Major in Visual Communication",
      "Bachelor of Library and Information Science",
    ],
  },
  {
    field: "Education",
    programs: [
      "Bachelor in Elementary Education",
      "Bachelor in Secondary Education",
      "Bachelor of Physical Education",
    ],
  },
  {
    field: "Maritime",
    programs: [
      "BS Marine Transportation",
    ],
  },
  {
    field: "Public Service",
    programs: [
      "BS Community Development",
      "BS Criminology",
      "BS Foreign Service",
      "BS International Studies",
      "BS Public Safety",
      "BS Social Work",
      "Bachelor of Public Administration",
    ],
  },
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

/** Number of programs shown before the "+ N more" expand toggle. */
const PREVIEW_COUNT = 4;

/**
 * Expandable field card — shows the first `PREVIEW_COUNT` programs by default.
 * Clicking "+ N more" reveals the full list with a smooth height animation.
 */
function FieldCard({ field, programs }: { field: string; programs: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const count = programs.length;
  const preview = programs.slice(0, PREVIEW_COUNT);
  const remaining = count - preview.length;
  const hasMore = remaining > 0;

  return (
    <div className="border-t border-border pt-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-foreground">
          {field}
        </h3>
        <span className="font-display text-sm font-semibold text-primary">
          {count}
        </span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {preview.map((p) => (
          <li
            key={p}
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {p}
          </li>
        ))}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.li
              key="expanded"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <ul className="space-y-1.5">
                {programs.slice(PREVIEW_COUNT).map((p) => (
                  <li
                    key={p}
                    className="text-sm leading-relaxed text-muted-foreground"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </motion.li>
          )}
        </AnimatePresence>
      </ul>
      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary/80"
          aria-expanded={expanded}
        >
          {expanded ? (
            <>Show less</>
          ) : (
            <>+ {remaining} more in this field</>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </div>
  );
}

export function LandingPage() {
  const navigate = useRouterStore((s) => s.navigate);
  const user = useAuthStore((s) => s.user);

  const goToDashboard = () => {
    navigate(user?.role === "ADMIN" ? "admin-dashboard" : "student-dashboard");
  };

  const scrollTo = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document
      .querySelector(href)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <ScrollProgress />
      <SiteHeader />

      <main className="flex-1">
        {/* Hero banner */}
        <section className="university-hero relative overflow-hidden">
          {/* Decorative parallax wash — drifts slowly on scroll */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            initial={{ scale: 1.05, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <HeroParallax className="relative">
            <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <div className="max-w-3xl">
                <motion.p
                  className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFE5BF]/90"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                >
                  Office of Admissions &amp; Guidance
                </motion.p>
                <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#FFFAF3] sm:text-5xl lg:text-6xl">
                  <MaskReveal immediate delay={0.25}>Chart a deliberate path</MaskReveal>
                  <br className="hidden sm:block" />
                  <MaskReveal immediate delay={0.38}>to the right college program.</MaskReveal>
                </h1>
                <LineDraw className="hero-rule mt-6" immediate delay={0.6} duration={1.1} />
                <motion.p
                  className="mt-6 max-w-2xl text-base leading-relaxed text-[#FFFAF3]/88 sm:text-lg"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.75 }}
                >
                  PathOptima is an academic guidance portal that helps Filipino
                  senior high school students identify CHED-recognized college
                  programs aligned with their track, subjects, and strengths —
                  with clear reasoning behind every recommendation.
                </motion.p>
                <motion.div
                  className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.9 }}
                >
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
                    onClick={scrollTo("#programs")}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#FFFAF3]/35 px-7 text-sm font-semibold text-[#FFFAF3] transition-colors hover:bg-[#FFFAF3]/10"
                  >
                    Explore Programs
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </motion.div>
              </div>
            </div>
          </HeroParallax>

          {/* Scroll-cue at the bottom of the hero */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.4 }}
          >
            <motion.div
              className="flex h-9 w-5 items-start justify-center rounded-full border border-[#FFFAF3]/40 p-1"
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-1 rounded-full bg-[#FFE5BF]" />
            </motion.div>
          </motion.div>
        </section>

        {/* Institutional stats strip */}
        <section aria-label="At a glance" className="border-b border-border bg-secondary/60">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <StaggerGroup
              as="dl"
              stagger={0.14}
              className="grid grid-cols-2 divide-x divide-border lg:grid-cols-4"
            >
              {STATS.map((s) => (
                <StaggerItem
                  key={s.label}
                  as="div"
                  className="px-4 py-7 text-center sm:py-9"
                >
                  <dd className="stat-value text-3xl sm:text-4xl lg:text-5xl">
                    <Counter value={s.value} />
                  </dd>
                  <dt className="mt-2 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground sm:text-sm">
                    {s.label}
                  </dt>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        {/* Information for — audience segmentation */}
        <section aria-label="Information for" className="py-16 lg:py-24">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="eyebrow-strong mb-2">Information for</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Resources for every member of the academic community.
              </h2>
              <p className="mt-3 text-muted-foreground">
                PathOptima serves three audiences with tailored tools, portals,
                and references.
              </p>
            </Reveal>

            <StaggerGroup
              stagger={0.14}
              delay={0.1}
              className="mt-10 grid gap-5 md:grid-cols-3"
            >
              {AUDIENCES.map((a) => (
                <StaggerItem key={a.id} as="div">
                  <a
                    id={a.id}
                    className="group flex h-full scroll-mt-32 flex-col rounded-lg border border-border bg-card p-7 transition-shadow hover:card-shadow"
                    href={a.href}
                    onClick={scrollTo(a.href)}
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
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        {/* Academic Programs — catalog */}
        <section
          id="programs"
          aria-label="Academic Programs"
          className="scroll-mt-32 border-y border-border bg-background py-16 lg:py-24"
        >
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="eyebrow-strong mb-2">Academic Programs</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                A catalog of 99 CHED-aligned degree programs.
              </h2>
              <p className="mt-3 text-muted-foreground">
                Programs are organized by field of study. Each entry maps to one
                or more Senior High School tracks under the CHED track-strand
                framework.
              </p>
            </Reveal>

            <StaggerGroup
              stagger={0.07}
              delay={0.05}
              className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {FIELDS.map((f) => (
                <StaggerItem key={f.field} as="div">
                  <FieldCard field={f.field} programs={f.programs} />
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal
              delay={0.1}
              className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
            >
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
            </Reveal>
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
              <Reveal y={32}>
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
              </Reveal>

              <Reveal y={40} delay={0.15}>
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
                      {TRACKS.map((t, i) => (
                        <motion.tr
                          key={t.code}
                          className="border-b border-border/70 last:border-b-0"
                          initial={{ opacity: 0, x: 24 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                          transition={{
                            duration: 0.7,
                            ease: [0.16, 1, 0.3, 1],
                            delay: 0.25 + i * 0.08,
                          }}
                        >
                          <td className="px-5 py-3.5 font-display text-sm font-semibold text-primary">
                            {t.code}
                          </td>
                          <td className="px-5 py-3.5 text-sm text-foreground">
                            {t.name}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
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
            <Reveal className="max-w-2xl">
              <p className="eyebrow-strong mb-2">How It Works</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                The admission &amp; guidance process.
              </h2>
              <p className="mt-3 text-muted-foreground">
                A four-step process from registration to a printable
                recommendation report.
              </p>
            </Reveal>

            <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
              {/* Animated horizontal connector line that draws across */}
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-3 hidden h-px w-full origin-left bg-border md:block"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              />
              {PROCESS_STEPS.map((s, i) => (
                <motion.li
                  key={s.n}
                  className="relative"
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                  transition={{
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0.3 + i * 0.12,
                  }}
                >
                  <div className="flex items-center gap-3 md:block">
                    <motion.span
                      className="process-numeral inline-flex h-12 w-12 items-center justify-center rounded-md border border-border bg-card text-2xl"
                      initial={{ scale: 0.85 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                      transition={{
                        duration: 0.7,
                        ease: [0.16, 1, 0.3, 1],
                        delay: 0.4 + i * 0.12,
                      }}
                    >
                      {s.n}
                    </motion.span>
                    <motion.span
                      aria-hidden="true"
                      className="hidden h-px w-8 origin-left bg-primary md:mt-4 md:block"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                      transition={{
                        duration: 0.6,
                        ease: [0.16, 1, 0.3, 1],
                        delay: 0.55 + i * 0.12,
                      }}
                    />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {s.desc}
                  </p>
                </motion.li>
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
              <Reveal y={32} className="lg:col-span-2">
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
              </Reveal>

              <Reveal y={40} delay={0.15} as="aside" className="rounded-lg border border-border bg-card p-7">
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
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* Footer — dense 4-column institutional */}
      <footer className="mt-auto border-t border-border bg-secondary/40">
        <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <StaggerGroup stagger={0.1} className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Col 1 — institutional description */}
            <StaggerItem as="div">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="PathOptima logo"
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-md object-contain"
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
            </StaggerItem>

            {/* Col 2 — Academics */}
            <StaggerItem as="div">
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
                        onClick={
                          l.href.startsWith("#") && l.href !== "#"
                            ? scrollTo(l.href)
                            : undefined
                        }
                        className="footer-link"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </StaggerItem>

            {/* Col 3 — Portals */}
            <StaggerItem as="div">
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
            </StaggerItem>

            {/* Col 4 — About */}
            <StaggerItem as="div">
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
                        onClick={
                          l.href.startsWith("#")
                            ? scrollTo(l.href)
                            : undefined
                        }
                        className="footer-link"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </StaggerItem>
          </StaggerGroup>

          {/* Bottom bar */}
          <Reveal delay={0.2} className="mt-12 border-t border-border pt-6">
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
          </Reveal>
        </div>
      </footer>
    </div>
  );
}
