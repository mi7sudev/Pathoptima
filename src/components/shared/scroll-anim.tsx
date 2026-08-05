"use client";

/**
 * Premium scroll-driven animation primitives.
 *
 * Design intent: mimic the restrained, scholarly motion language of
 * top-tier university websites (Cambridge, Yale, NUS, etc.) — slow,
 * deliberate reveals on enter, subtle parallax, line-draws, and
 * counter animations. NO bouncy springs, NO hover pop-ups.
 *
 * Easing: a single quintic ease-out curve `[0.16, 1, 0.3, 1]` is used
 * throughout for cohesion. Durations sit between 0.7s and 1.2s — slow
 * enough to feel considered, fast enough to never block reading.
 */

import { motion, useInView, useScroll, useSpring, useTransform, useMotionValue, animate, type Variants } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Shared tokens                                                       */
/* ------------------------------------------------------------------ */

const EASE_PREMIUM = [0.16, 1, 0.3, 1] as const;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* ScrollProgress — thin top reading-progress bar                      */
/* ------------------------------------------------------------------ */

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Reveal — single-element fade + slide-up on enter                    */
/* ------------------------------------------------------------------ */

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  once?: boolean;
  as?: "div" | "section" | "li" | "p" | "span" | "header" | "aside" | "ol" | "ul";
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  duration = 0.9,
  once = true,
  as = "div",
}: RevealProps) {
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-12% 0px -12% 0px" }}
      transition={{ duration, ease: EASE_PREMIUM, delay }}
    >
      {children}
    </MotionTag>
  );
}

/* ------------------------------------------------------------------ */
/* StaggerGroup + StaggerItem — sequential grid/list reveals           */
/* ------------------------------------------------------------------ */

type StaggerGroupProps = {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  once?: boolean;
  as?: "div" | "ul" | "ol" | "section";
};

export function StaggerGroup({
  children,
  className,
  stagger = 0.1,
  delay = 0,
  once = true,
  as = "div",
}: StaggerGroupProps) {
  const MotionTag = motion[as] as typeof motion.div;
  const variants: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };
  return (
    <MotionTag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-10% 0px -10% 0px" }}
    >
      {children}
    </MotionTag>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  y?: number;
  as?: "div" | "li" | "article" | "span";
};

export function StaggerItem({
  children,
  className,
  y = 28,
  as = "div",
}: StaggerItemProps) {
  const MotionTag = motion[as] as typeof motion.div;
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: EASE_PREMIUM },
    },
  };
  return (
    <MotionTag className={className} variants={variants}>
      {children}
    </MotionTag>
  );
}

/* ------------------------------------------------------------------ */
/* MaskReveal — clip-path line reveal for headlines                    */
/* ------------------------------------------------------------------ */

type MaskRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  /** When true, animates on mount (for above-the-fold / hero content). */
  immediate?: boolean;
};

export function MaskReveal({
  children,
  className,
  delay = 0,
  duration = 1.1,
  immediate = false,
}: MaskRevealProps) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <motion.span
        className={className}
        style={{ display: "inline-block" }}
        initial={{ y: "110%" }}
        animate={immediate ? { y: "0%" } : undefined}
        whileInView={immediate ? undefined : { y: "0%" }}
        viewport={immediate ? undefined : { once: true, margin: "-10% 0px -10% 0px" }}
        transition={{ duration, ease: EASE_PREMIUM, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* LineDraw — horizontal rule that draws from left to right            */
/* ------------------------------------------------------------------ */

type LineDrawProps = {
  className?: string;
  delay?: number;
  duration?: number;
  width?: string;
  /** When true, animates on mount (for above-the-fold / hero content). */
  immediate?: boolean;
};

export function LineDraw({
  className,
  delay = 0.2,
  duration = 1.0,
  width = "4rem",
  immediate = false,
}: LineDrawProps) {
  return (
    <motion.span
      aria-hidden="true"
      className={className}
      style={{ display: "block", width, height: "2px" }}
      initial={{ scaleX: 0, transformOrigin: "left center" }}
      animate={immediate ? { scaleX: 1 } : undefined}
      whileInView={immediate ? undefined : { scaleX: 1 }}
      viewport={immediate ? undefined : { once: true, margin: "-10% 0px -10% 0px" }}
      transition={{ duration, ease: EASE_PREMIUM, delay }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Counter — animated number count-up on enter                         */
/* ------------------------------------------------------------------ */

type CounterProps = {
  value: string;
  className?: string;
  duration?: number;
  delay?: number;
};

/**
 * Parses a stat string like "99", "92%", "5-Stage", "5" into a
 * count-up animation. Non-numeric prefixes/suffixes are preserved
 * and the first numeric token is animated.
 */
export function Counter({ value, className, duration = 1.6, delay = 0.2 }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });
  const motionValue = useMotionValue(0);
  const display = useTransform(motionValue, (latest) => formatValue(value, latest));

  useEffect(() => {
    if (!inView) return;
    const target = extractNumber(value);
    const controls = animate(motionValue, target, {
      duration,
      ease: EASE_SOFT,
      delay,
    });
    return () => controls.stop();
  }, [inView, value, duration, delay, motionValue]);

  return <motion.span ref={ref} className={className}>{display}</motion.span>;
}

function extractNumber(value: string): number {
  const match = value.match(/-?\d+(\.\d+)?/);
  if (!match) return 0;
  return parseFloat(match[0]);
}

function formatValue(original: string, current: number): string {
  const match = original.match(/(-?\d+)(\.\d+)?/);
  if (!match) return original;
  const numericPart = match[0];
  const isDecimal = !!match[2];
  const target = parseFloat(numericPart);
  const rounded = isDecimal ? current.toFixed(1) : Math.round(current).toString();
  // Replace only the first numeric occurrence, keep prefix/suffix.
  return original.replace(numericPart, rounded.startsWith("-") ? rounded : rounded.padStart(target.toString().length, "0"));
}

/* ------------------------------------------------------------------ */
/* Parallax — subtle vertical parallax tied to scroll                  */
/* ------------------------------------------------------------------ */

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  offset?: number; // px of travel
};

export function Parallax({ children, className, offset = 60 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* HeroParallax — parallax for hero content (stronger, scroll-up only) */
/* ------------------------------------------------------------------ */

type HeroParallaxProps = {
  children: ReactNode;
  className?: string;
};

export function HeroParallax({ children, className }: HeroParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, opacity }}>{children}</motion.div>
    </div>
  );
}
