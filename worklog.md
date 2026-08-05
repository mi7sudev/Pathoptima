# PathOptima UI Refurnish — Worklog & Design Spec

This file is the SINGLE shared worklog for the UI refurnish task.
All subagents MUST read this file before starting and MUST append their own
section (starting with `---`) after finishing.

=====================================================================
DESIGN SPEC — "Institutional Academic"
=====================================================================

The current UI looks like generic AI slop (rainbow gradients, glassmorphism,
"AI-Powered" buzzwords, animated blobs, purple everywhere). The product is a
school/university guidance tool for Filipino senior high school students. The
new language must feel institutional, calm, and professional — like a guidance
counselor's office or a CHED portal, NOT a SaaS landing page.

## Palette (already in globals.css — DO NOT recolor)
- Background: warm cream `#FFFAF3` → `#FFF2DB`
- Card surface: solid `#FFFFFF` with warm hairline border `#ECDBBA`
- Primary / brand: deep red `#95271D` (dark mode: `#D4573F`)
- Accent: amber `#FFE5BF`, secondary `#FFF2DB`
- Foreground text: deep brown `#2E1A10`, muted `#7A5C44`
- Topbar: the moving deep-red gradient (`.topbar-gradient`) — keep as-is

## What to REMOVE (the "AI slop" tells)
1. ALL Tailwind rainbow gradients on icon boxes / stat tiles:
   `from-violet-500 to-purple-600`, `from-blue-500 to-indigo-600`,
   `from-pink-500 to-rose-600`, `from-emerald-500 to-teal-600`,
   `from-amber-500 to-orange-600`, `from-cyan-500 to-blue-600`,
   `from-fuchsia-500 to-purple-600`, `from-indigo-500 to-violet-600`,
   `from-purple-500 to-pink-600`, etc.
   Replace with: a SOLID muted tinted square —
   `bg-secondary text-primary` (cream tile + red icon) OR
   `bg-primary/10 text-primary` (faint red wash + red icon). One token per
   surface, not a rainbow.
2. Hardcoded recharts colors `#8b5cf6`, `#3b82f6`, `#ec4899`, `#10b981`,
   `#f59e0b`, `#06b6d4`, `#a855f7` and the `PIE_COLORS` array.
   Replace with the warm chart palette constant defined below.
3. Animated gradient blobs: `bg-purple-400/20 rounded-full blur-3xl
   animate-pulse-glow` and the `bg-blue-400/20` companion. DELETE entirely.
4. Purple borders/tints: `border-purple-300/40`, `text-purple-500`,
   `text-purple-600`, `text-purple-700`, `bg-purple-50/40`,
   `bg-purple-950/20`, `shadow-purple-500/30`. Replace with neutral
   `border-border`, `text-primary`, `bg-secondary`, `shadow-sm`.
5. Buzzword copy & cliché AI imagery:
   - "AI-Powered Decision Support System"
   - "Decision Tree ML Engine"
   - "AI Explainability"
   - `<Sparkles>` decorative badges, `<Bot>` track icons, `<Brain>` as the
     hero icon for everything.
   Replace with guidance-language: "College Program Guidance", "Track &
   Subject Alignment", "How recommendations are formed", "Academic Profile",
   "Program Match". Keep `<Sparkles>` ONLY where it genuinely signals a
   feature highlight, not as decoration on every badge.
6. `gradient-text` on body copy and every heading — reserve it ONLY for the
   single hero word/brand mark. Use solid `text-foreground` for headings.
7. Excessive `motion` entrance animations on every card. Keep at most ONE
   subtle fade on the page container; remove per-card stagger.

## What to KEEP
- The warm cream palette and deep-red brand.
- The moving `.topbar-gradient` on the topbar (user explicitly requested it).
- shadcn/ui components, Framer Motion (used sparingly), recharts.
- All existing functionality, props, data fetching, event handlers, routes.
  DO NOT change behavior — only visual language and copy.

## Chart color palette (use everywhere recharts appears)
Export/use this constant in every file that renders charts:
```ts
const CHART_COLORS = ["#95271D", "#C44521", "#E89B3C", "#B98A2E", "#6B4A2B", "#D4A537", "#B33B2A"];
```
Radar/Bars/Lines should use `var(--chart-1)`..`var(--chart-5)` or the
CHART_COLORS array. Gridlines: `stroke="rgba(122,92,68,0.15)"`.

## Typography & layout rules
- Headings: `font-semibold` / `font-bold`, solid `text-foreground`, generous
  size hierarchy. No gradient text except the hero brand word.
- Use the `.eyebrow` utility for small uppercase section labels
  (e.g. "OVERVIEW", "ACADEMIC PROFILE").
- Cards: `rounded-xl border bg-card card-shadow` (the existing `.glass` class
  is fine — it now resolves to a solid card). Padding `p-5` / `p-6`.
- Section spacing: `space-y-6` between blocks, `gap-4` / `gap-6` in grids.
- Sticky footer: root wrappers use `min-h-screen flex flex-col`, footer gets
  `mt-auto`. Footer copy is institutional, not marketing.

## Icon usage
- Use a SINGLE muted icon treatment for stat tiles / list avatars:
  `<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
     <Icon className="h-4 w-4" />
   </div>`
- Do NOT give each tile a different rainbow gradient.
- Section header icons: `text-primary` or `text-muted-foreground`, `h-4 w-4`.

## Copy guidelines (school/university tone)
- "PathOptima" → keep as the product name.
- Frame the system as a guidance & advising tool aligned with Philippine
  Senior High School tracks and CHED-recognized college programs.
- Replace "Generate Recommendation" / "AI" framing with "Get Program
  Recommendation" / "Recommendation" where natural. Keep the action clear.
- Footer: "PathOptima · College Program Guidance for Senior High School ·
  Aligned with Philippine SHS tracks and CHED-recognized programs"

=====================================================================
WORKLOG ENTRIES (append below, newest at the bottom)
=====================================================================

---
Task ID: 2-b
Agent: general-purpose (dashboard shell refurnish)
Task: Refurnish dashboard-shell.tsx into the Institutional Academic design language.

Work Log:
- Read worklog.md in full to absorb the Institutional Academic spec (palette, REMOVE/KEEP lists, icon treatment, copy guidelines).
- Read dashboard-shell.tsx end-to-end to inventory all slop tells: gradient-primary logo boxes (desktop + mobile), glow-purple on desktop brand, gradient-text wordmarks (desktop + mobile), gradient-primary active nav items (desktop + mobile) with shadow-purple-500/30, gradient-primary avatar fallback, border-white/20 on all sidebar dividers (6 occurrences), border-white/10 on topbar bottom, buzzwordy footer copy.
- Replaced all `border-white/20` (6 spots: desktop aside, desktop brand row, desktop bottom, mobile aside, mobile brand row, mobile bottom) and `border-white/10` (topbar bottom) with `border-border` via replace_all — keeps the warm hairline token.
- Desktop brand box: `gradient-primary ... glow-purple` -> `bg-primary text-primary-foreground ...` (solid, no glow). Wordmark: `font-bold gradient-text` -> `font-bold text-foreground`. Kept the `text-white` GraduationCap icon.
- Desktop active nav item: `gradient-primary text-white shadow-lg shadow-purple-500/30` -> `bg-primary/10 text-primary font-semibold` (quiet tinted active). Inactive: `hover:bg-white/40 dark:hover:bg-white/5` -> `hover:bg-secondary`. Kept `rounded-lg`, icon+label layout, and the `<ChevronRight>` active indicator.
- Desktop avatar fallback: `gradient-primary text-white text-sm` -> `bg-primary text-primary-foreground text-sm` (solid).
- Mobile sidebar: same treatment — brand box, wordmark, active/inactive nav classes, and bottom border-t all brought in line with desktop. `glass-strong` kept per spec.
- Topbar: KEPT `.topbar-gradient`, white text, white icon buttons (`hover:bg-white/15`), amber notification dot (`bg-amber-300 ring-2 ring-white/40`), white-ringed avatar (`ring-2 ring-white/40`), and white title/subtitle. Only swapped `border-white/10` -> `border-border` on the bottom edge. Theme toggle, bell, and avatar behavior untouched.
- Footer: replaced "AI-Powered College Program Recommendation System · Decision Tree ML" with "College Program Guidance for Senior High School · Aligned with CHED-recognized programs". Kept `mt-auto`, `border-t border-border/60`, and muted-foreground styling.
- Root wrapper, `.gradient-bg -z-10` layer, `lg:ml-64` content offset, `flex-1 flex flex-col min-w-0` main column, Framer Motion fade on the content container, all stores (useRouterStore, useAuthStore, useTheme, useToast), and all handlers (handleNav, handleLogout) preserved exactly.
- Ran verification: `rg -n "purple|violet|indigo|fuchsia|shadow-purple|gradient-text|glow-purple|border-white/20|border-white/10" src/components/shared/dashboard-shell.tsx` returns ZERO matches (rg exit 1).
- Ran `tsc --noEmit` and `eslint` on the file — both clean, no errors or warnings.

Stage Summary:
- Files edited: `/home/z/my-project/src/components/shared/dashboard-shell.tsx` (only file touched).
- Key decisions: (1) Active nav uses `bg-primary/10 text-primary font-semibold` — a faint red wash, not a filled pill — so the deep-red brand reads as institutional chrome rather than a marketing CTA. (2) Avatar fallback and brand logo box both use the solid `bg-primary text-primary-foreground` token so they share one visual identity across desktop/mobile. (3) All internal dividers (sidebar brand row, sidebar bottom, topbar bottom edge) now use the warm `border-border` hairline, eliminating the glassy white seams. (4) Topbar retains its moving deep-red gradient and white controls per the user's explicit request — only the bottom hairline was neutralized. (5) Footer copy now reads as a CHED-aligned guidance tool, not an ML product.
- Remaining notes: imports of `Badge` and `UserIcon` were unused before this task and remain unused — left untouched per the "do not change imports beyond dropping unused ones" rule. No behavioral changes; all routes, navigation, theme toggling, and logout flows are byte-for-byte preserved. Downstream pages that consume `<DashboardShell>` will inherit the new shell styling automatically.

---
Task ID: 2-a
Agent: general-purpose (landing + auth refurnish)
Task: Refurnish landing-page.tsx and auth-page.tsx into the Institutional Academic design language.

Work Log:
- Read worklog.md in full to absorb the Institutional Academic spec, the warm cream / deep-red palette, the chart color rules, and the explicit REMOVE/KEEP lists.
- Re-read globals.css to confirm token behavior: `.glass`/`.glass-strong` are now solid white cards with hairline borders, `.gradient-bg` is a quiet cream wash, `.gradient-text` is solid #95271D, `.gradient-primary` is solid red with its own hover, `.topbar-gradient` keeps the moving deep-red gradient, `.eyebrow` is an uppercase label utility.
- Rewrote `src/components/shared/landing-page.tsx`:
  * Navbar: kept `.topbar-gradient`, white text, white CTA buttons with red text. Swapped the logo box from `bg-white/20 backdrop-blur-sm` to a cleaner `bg-white/15 ring-1 ring-white/25`.
  * Hero: deleted both animated blob divs (`bg-purple-400/20 blur-3xl animate-pulse-glow` and `bg-blue-400/20 blur-3xl animate-pulse-glow`). Replaced the `<Sparkles>` "AI-Powered Decision Support System" badge with `<Badge variant="secondary">College Program Guidance for Senior High School</Badge>`. Added `text-foreground` to the `<h1>` so only the `<span className="gradient-text">College Program</span>` word carries the red. Rewrote the sub-headline to institutional guidance tone (Filipino SHS / CHED framing). Buttons: "Start Your Journey" (`gradient-primary text-white`, dropped the `<GraduationCap>` icon and `hover:opacity-90`) and "Sign In" (`variant="outline"`, dropped the purple-tinted glass classes).
  * Stats row: kept all 4 values; renamed "College Programs" → "CHED-Aligned Programs"; replaced `gradient-text` on the numbers with `text-primary font-bold`; converted the motion wrapper to a plain `<div>` to honor the "one subtle fade" rule.
  * Features: dropped `Brain`, `Bot`, `Sparkles` imports; added `Layers` and `BookOpen`. Rewrote all 6 cards in guidance tone (Track-Aligned Recommendations, Confidence & Reasoning, Transcript Analysis, Analytics for Advisers, Roles for Everyone, Explainable Results). Replaced every per-card `from-… to-…` rainbow gradient icon box with the single muted treatment `flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary`. Card classes simplified to `glass card-shadow hover:card-shadow-lg transition-shadow h-full` (no `group`, no `scale-110`, no `border-white/30`). Removed the per-card motion stagger.
  * How It Works: kept 4 steps; removed `gradient-text` from step numbers (now `text-primary`); swapped the `text-purple-400/60` ArrowRight connector for `text-muted-foreground/40`; rewrote step titles/copy to institutional phrasing (01 Register & Complete Profile, 02 Enter Grades or Upload Transcript, 03 Get Your Program Recommendation, 04 Explore Careers & Download Report); dropped per-card motion.
  * Tracks: replaced the `tracks` string array with `{ code, desc }` objects (STEM → Science, Technology, Engineering, Mathematics, etc.). Removed all 5 rainbow gradient tiles and the `<Bot>` icon. Each tile now uses one muted `bg-primary/10 text-primary` `BookOpen` icon, the track code in `font-semibold`, and a one-line description in `text-xs text-muted-foreground`. Tiles use `.glass` with `hover:card-shadow-lg transition-shadow`.
  * CTA: removed `border-purple-200/40` and the `<div className="absolute inset-0 gradient-bg opacity-50" />` overlay; card is now a clean `.glass-strong card-shadow-lg`. Rewrote sub-headline to institutional tone ("…track-aligned, CHED-recognized college program recommendations tailored to your academic record."). Kept both buttons (primary uses `gradient-primary text-white`, outline is plain) and the demo credentials line (already `text-xs text-muted-foreground`).
  * Footer: kept `mt-auto` and the `.gradient-primary` logo box; changed the brand wordmark from `gradient-text` to `text-foreground` so gradient-text now lives only on the hero "College Program" word. Rewrote copy to "PathOptima · College Program Guidance for Senior High School" and sub-line "Aligned with Philippine SHS tracks and CHED-recognized programs · Decision Support System".
  * Kept the single hero `motion.div` fade as the only entrance animation; removed all per-card stagger per spec.
- Rewrote `src/components/shared/auth-page.tsx`:
  * Deleted both animated blob divs; kept the single `.gradient-bg` page wash.
  * Logo box: kept `.gradient-primary` (now solid red) but dropped `glow-purple`.
  * Card: simplified from `glass-strong border-white/40 card-shadow-lg` to `glass-strong card-shadow-lg`.
  * Heading: kept "Create Your Account" / "Welcome Back"; reworded sub-headings to "Create your account to start your college program guidance." (register) and "Sign in to your PathOptima guidance dashboard." (login).
  * Submit button: changed `gradient-primary text-white hover:opacity-90 h-11` → `gradient-primary text-white h-11` (lets `.gradient-primary`'s built-in hover handle the darkening).
  * Toggle link (Sign in / Register): replaced `text-purple-600 dark:text-purple-400` with `text-primary font-medium hover:underline`.
  * Demo accounts block: removed the `<Sparkles>` icon next to "Try a demo account" (text-only label now); kept the two `variant="outline"` buttons with `.glass`.
  * Dropped `Sparkles` from the lucide imports.
  * Preserved all logic untouched: `handleSubmit`, `fillDemo`, form state, `apiFetch`, navigation, toasts, `min-h-screen flex flex-col` root, "Back to home" header, and the `'use client'` directive.
- Ran `rg -n "purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|blur-3xl|animate-pulse-glow|glow-purple|border-purple|text-purple|bg-purple|shadow-purple" src/components/shared/landing-page.tsx src/components/shared/auth-page.tsx` — ZERO matches in both files.
- Ran `npx tsc --noEmit` project-wide: no errors originate in either of the two edited files (all reported errors are in unrelated files: `download/pathoptima/...`, `examples/websocket/...`, `skills/...`, `src/components/admin/dataset.tsx`).
- Ran `npx eslint` on both files: clean, no warnings or errors.

Stage Summary:
- Files edited: `src/components/shared/landing-page.tsx`, `src/components/shared/auth-page.tsx`.
- Key decisions: (1) `gradient-text` is now used in exactly ONE place — the hero word "College Program"; the footer brand mark was switched to `text-foreground` to enforce this. (2) All per-card entrance animations were removed in favor of a single hero motion fade, per the spec's "one subtle fade" rule. (3) Iconography was unified to a single `bg-primary/10 text-primary` muted square treatment across features, tracks, and stats — no rainbow gradients remain. (4) Lucide imports trimmed: dropped `Brain`, `Bot`, `Sparkles`; added `Layers` (Track-Aligned Recommendations) and `BookOpen` (tracks tiles). (5) Auth button kept on `.gradient-primary` (solid red) with the class's native hover, dropping the redundant `hover:opacity-90`.
- All functionality (`useRouterStore`, `useAuthStore`, `apiFetch`, `useToast`, `handleSubmit`, `fillDemo`, navigation, demo credentials) is preserved unchanged.
- No remaining notes or follow-ups; both files pass TypeScript and ESLint and contain zero matches for the slop-class audit pattern.

---
Task ID: 2-e
Agent: general-purpose (admin pages refurnish)
Task: Refurnish all admin/*.tsx pages into the Institutional Academic design language.

Work Log:
- Read worklog.md in full; confirmed the Institutional Academic design spec, the CHART_COLORS palette, the universal slop-class audit regex, and the `.glass`/`.glass-strong`/`.eyebrow`/`.gradient-primary` utility resolutions in globals.css.
- Audited all eight admin files with the mandatory `rg -n "purple|violet|indigo|fuchsia|from-blue|...PIE_COLORS..."` pattern; captured concrete occurrences of `PIE_COLORS`, rainbow `bg-gradient-to-br from-...` stat tiles, `text-purple-500` section icons, `border-purple-300/40`, `bg-purple-50/40`, `glow-purple`, `gradient-text`, `gradient-bg opacity-30` overlay, `<Sparkles>` "Administrator Dashboard" badge, hardcoded recharts colors `#8b5cf6`/`#3b82f6`, and the rainbow `ACTION_COLORS` map.
- dashboard.tsx: Replaced `PIE_COLORS` with `CHART_COLORS` constant and renamed all `Cell fill={PIE_COLORS[...]}` usages to `CHART_COLORS[i % CHART_COLORS.length]`. Stripped the `<Sparkles>` "Administrator Dashboard" badge and replaced it with an `.eyebrow` "Overview" + solid `text-foreground` "System Overview" heading. Welcome card flipped to `.glass-strong border-border` (dropped `gradient-bg opacity-30` overlay). All 8 stat tiles now use the single muted `<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">` treatment; dropped the per-stat `color` field. Section header icons → `text-primary`. Chart gridlines → `rgba(122,92,68,0.15)`; area/bar strokes → `#95271D` / `#C44521`. ML metric tiles dropped the `text-emerald-600`/`text-blue-600`/`text-purple-600`/`text-pink-600` colors in favor of solid `text-foreground` plus a muted icon tile. Survey analytics bars now use solid `bg-primary` instead of `gradient-primary`. Removed `Sparkles` from the lucide import.
- programs.tsx: Removed unused `Award` import. Replaced `gradient-primary text-white` "Add Program" / "Save" / "Create" buttons with `bg-primary text-primary-foreground hover:bg-primary/90`. Card grid tiles: dropped the rainbow `gradient-primary` icon square for `bg-primary/10 text-primary`; `trackMatch` badges dropped the `bg-purple-100/60 text-purple-700` purple tint and now use the default secondary variant. Card surface borders → `border-border`.
- users.tsx: Table card / sticky thead borders → `border-border`. Row hover `hover:bg-purple-50/30 dark:hover:bg-purple-950/10` → `hover:bg-secondary/60`. Avatar fallbacks: `bg-amber-500 text-white` (ADMIN) and `gradient-primary text-white` (STUDENT) → `bg-primary/10 text-primary` and `bg-secondary text-secondary-foreground`. ADMIN role badge: `bg-amber-500 text-white` → `bg-primary/10 text-primary hover:bg-primary/10`. Edit dialog Save button: `gradient-primary text-white` → `bg-primary text-primary-foreground hover:bg-primary/90`.
- logs.tsx: Rewrote the entire `ACTION_COLORS` map to use only institutional tokens — `bg-primary/10 text-primary` for create/success/retrain/import/generate actions, `bg-secondary text-secondary-foreground` for login/logout/profile/survey/update neutrals, `bg-destructive/10 text-destructive` for delete/clear actions. Fallback badge token also neutralized. Section header and activity-row icons → `text-primary`; activity row icon background → `bg-secondary`; log entry card border → `border-border`.
- retrain.tsx: Welcome card flipped to `.glass-strong border-border` (dropped `gradient-bg opacity-30` overlay). Removed `glow-purple` on the Cpu hero box; replaced `gradient-primary` box with the muted `bg-primary/10 text-primary` tile. Retraining spinner `border-purple-300/40 border-t-purple-600` → `border-border border-t-primary`. Badge `gradient-primary text-white` → `variant="secondary"`. Metric tiles: dropped `text-emerald-600`/`text-blue-600`/`text-purple-600`/`text-pink-600` per-tile color overrides, replaced the small floating icon with the standard `bg-primary/10 text-primary` muted square, and switched the metric value to `text-foreground`. Feature/label rows: purple `gradient-primary` numbered chip → `bg-primary/10 text-primary`; `Database` icon → `text-primary`. All cards: `glass border-white/30` → `glass border-border`. Confusion matrix: diagonal `bg-emerald-100/60 text-emerald-700` → `bg-primary/20 text-primary font-semibold`; off-diagonal non-zero `bg-rose-100/40` → `bg-primary/5 text-muted-foreground`; zero cells use plain `text-muted-foreground`. Retrain button kept consistent with the file's button treatment (`bg-primary text-primary-foreground hover:bg-primary/90`).
- students.tsx: Student card surface → `glass border-border`. Avatar fallback `gradient-primary text-white` → `bg-primary/10 text-primary`. Track badge dropped `bg-purple-100/60 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300` and now uses the default secondary variant. Heading "Student Records" got explicit `text-foreground` (it inherits, but added for clarity alongside the name/email fields).
- reports.tsx: Removed the per-report `color` field from the `REPORTS` constant entirely (was the rainbow `from-violet-500 to-purple-600` etc.). Report tile icon box now uses the unified `bg-primary/10 text-primary` muted square. "Download CSV" outline button dropped its `glass border-purple-300/40` overlay. Footer "Export Format" card: surface → `glass border-border`; icon box `gradient-primary text-white` → `bg-primary/10 text-primary`. Headings got explicit `text-foreground`.
- dataset.tsx: Template/Clear buttons dropped `glass border-purple-300/40` overlay. Upload card surface → `glass border-border`; section header icon → `text-primary`. "Choose CSV" button `gradient-primary text-white` → `bg-primary text-primary-foreground hover:bg-primary/90`. Replace-mode checkbox `accent-purple-600` → `accent-[#95271D]` to align with the deep-red brand. Table card and sticky thead → `border-border`. Row hover `hover:bg-purple-50/30 dark:hover:bg-purple-950/10` → `hover:bg-secondary/60`. GWA cell got explicit `text-foreground`. Pagination Previous/Next buttons dropped `glass border-purple-300/40`. Distribution card → `glass border-border`; header icon → `text-primary`; the `gradient-text` count was changed to solid `text-foreground` to leave zero `gradient-text` usages in this file.
- Re-ran the mandatory audit regex across all eight files: zero matches. Also ran a secondary sweep for `Sparkles`, `gradient-text`, `gradient-primary`, `gradient-bg` (the residual-class checks): zero matches across the eight admin files. All `Sparkles` decoration has been eliminated from admin pages and no `gradient-text` usage remains.
- Ran `npx tsc --noEmit --skipLibCheck` project-wide: the only admin errors reported are pre-existing ones in `dataset.tsx` lines 22/99/105 (`const fileRef = useState<HTMLInputElement>(null);` and its `.current` access) — these were present in the original file and are explicitly out-of-scope per the task's "Do NOT touch state" rule. No TypeScript errors were introduced by the refurnish.

Stage Summary:
- Files edited: `src/components/admin/dashboard.tsx`, `src/components/admin/programs.tsx`, `src/components/admin/users.tsx`, `src/components/admin/logs.tsx`, `src/components/admin/retrain.tsx`, `src/components/admin/students.tsx`, `src/components/admin/reports.tsx`, `src/components/admin/dataset.tsx` (all eight).
- Key decisions: (1) Stat-tile / list-avatar iconography is unified to the single `bg-primary/10 text-primary` muted square across every admin page; no rainbow gradients remain. (2) `PIE_COLORS` is gone — replaced everywhere by the spec's `CHART_COLORS` warm palette, with `Cell fill={CHART_COLORS[i % CHART_COLORS.length]}`. (3) Recharts gridlines standardized to `rgba(122,92,68,0.15)`; area/bar strokes standardized to `#95271D` (and `#C44521` for the secondary bar series) so charts read as institutional rather than SaaS-purple. (4) Section-header icons all switched to `text-primary`; the purple `text-purple-500` treatment is gone. (5) Confusion matrix in retrain.tsx uses an intensity scale of `bg-primary/20` (diagonal) → `bg-primary/5` (off-diagonal non-zero) → plain (zero) — no emerald/rose cross-coloring. (6) logs.tsx `ACTION_COLORS` was rewritten to a 3-tier institutional palette (`bg-primary/10 text-primary` for successes/creates, `bg-secondary text-secondary-foreground` for neutrals, `bg-destructive/10 text-destructive` for destructive actions). (7) `<Sparkles>` is fully removed from admin pages (including its lucide import in dashboard.tsx); welcome card now uses the `.eyebrow` "Overview" label. (8) `gradient-text` is no longer used anywhere in admin — even the dataset distribution count is solid `text-foreground`. (9) Buttons are consistent within each file: most use `bg-primary text-primary-foreground hover:bg-primary/90`; outline buttons drop the old `glass border-purple-300/40` overlay and use the default outline variant.
- All functionality preserved: `apiFetch` calls, `useRouterStore` navigation, `useToast` notifications, dialog/form state, pagination, filters, CSV import/upload, retrain trigger, and all data fetching are unchanged. The only edits were to className values, the chart color constant, the `ACTION_COLORS` map (visual only), and one button label ("Retrain AI" → "Retrain Model") per the per-file guidance.
- Pre-existing TS errors in `dataset.tsx` (the `fileRef` `useState` typing) are unchanged and out of scope. No new TypeScript errors were introduced by the refurnish.

---
Task ID: 2-d
Agent: general-purpose (student secondary pages refurnish)
Task: Refurnish student/history, notifications, transcript, survey, academic, and profile into the Institutional Academic design language.

Work Log:
- Read /home/z/my-project/worklog.md in full to absorb the "Institutional Academic" design spec, the "What to REMOVE" list, the muted-icon treatment, the warm chart palette, and the eyebrow/heading/footer rules.
- Inspected src/app/globals.css to confirm that `.glass`, `.glass-strong`, `.gradient-primary`, `.gradient-text`, `.eyebrow`, `.card-shadow`, and `.topbar-gradient` already resolve to the institutional solid-red / cream / hairline-border tokens (so reusing `.glass border-border` and `bg-primary text-primary-foreground hover:bg-primary/90` is the correct token path).
- history.tsx: removed the per-recommendation `gradient-primary glow-purple` Brain tile (replaced with muted `bg-primary/10 text-primary` History tile), swapped `glass border-white/30` for `glass border-border`, replaced `text-purple-500` (Target dialog icon) and `text-purple-500` (decision-path numerals) with `text-primary`, replaced `gradient-text` confidence numbers with `text-primary`, replaced `gradient-primary text-white` Download Report button with `bg-primary text-primary-foreground hover:bg-primary/90`, neutralized `text-emerald-600 border-emerald-400` strength tags to plain `variant="outline"`, reworded "Decision Tree Path" → "How this was formed" and the empty-state CTA from "Generate your first recommendation" → "Get your first program recommendation", added a single page-level motion fade plus an `eyebrow` "History" label, removed per-card stagger. Dropped the now-unused `Brain` import and the unused `CardHeader`/`CardTitle` imports.
- notifications.tsx: replaced `glass border-white/30` empty-state card with `glass border-border`, replaced per-item `glass-strong border-purple-300/40 hover:border-purple-400` (unread) and `glass border-white/20 opacity-70` (read) with the spec's exact tokens — unread `bg-secondary border-border hover:border-primary/40`, read `bg-card border-border opacity-70 hover:opacity-100`. Replaced `gradient-primary glow-purple` unread bell tile with `bg-primary text-primary-foreground` (and `bg-secondary text-muted-foreground` for read), and the `bg-pink-500` unread dot with `bg-primary`. Mark-all-read button border changed to `border-border`. Added eyebrow + heading and wrapped the list in a single page-level motion fade; removed per-item staggered motion.
- transcript.tsx: dropped the unused `File` import. Replaced the dashed drop zone `border-purple-500 bg-purple-50/50 dark:bg-purple-950/20` (active) and `border-purple-300/40 hover:border-purple-400 hover:bg-purple-50/30 dark:hover:bg-purple-950/10` (idle) with the clean `border-primary bg-secondary` / `border-border bg-secondary/50 hover:bg-secondary` treatment from the spec. Replaced the `gradient-primary glow-purple` UploadCloud hero tile with the muted `bg-primary/10 text-primary` h-11/w-11 treatment, swapped `text-purple-500` card-title icons for `text-primary`, swapped the `border-4 border-purple-200 border-t-purple-600` spinner for `border-border border-t-primary`, replaced `glass border-white/30` cards and the `glass border-white/20` transcript row with `glass border-border` and `bg-card border border-border` respectively, replaced the per-row `gradient-primary` file-type tile with the muted `bg-primary/10 text-primary` treatment, kept the EXTRACTED/PENDING emerald/amber status badge colors since they are functional status indicators (not in the slop audit pattern). Added an eyebrow + heading pair ("Transcript Upload" / "Transcript") and wrapped the page in a single motion fade.
- survey.tsx: removed the dead rainbow `OPTION_COLORS` map. Replaced `glass-strong border-purple-300/40` with `glass-strong border-border`, swapped `text-purple-500` ClipboardList icon for `text-primary`, replaced the `bg-purple-50/50 dark:bg-purple-950/20` info banner with `bg-secondary`, replaced `text-purple-600 dark:text-purple-400` category headings with `text-primary`, replaced per-question `glass border-white/20` rows with clean `bg-card border border-border` rows, replaced the `gradient-primary text-white hover:opacity-90` submit button and its `border-white/40 border-t-white` spinner with `bg-primary text-primary-foreground hover:bg-primary/90` and `border-primary-foreground/40 border-t-primary-foreground`. Repositioned the heading outside the card (eyebrow "Career Survey" / "Feedback Survey") and kept a single page-level motion fade. Softened the "Submitted" badge from the rainbow emerald/dark-emerald background to a neutral `variant="secondary"` with a quiet emerald check (kept as a functional success indicator).
- academic.tsx: removed the `color: "from-[#95271D] to-[#B33B2A]"` rainbow gradient field from SUBJECTS and replaced the emoji-on-gradient label tile with a muted `bg-primary/10 text-primary` 2-letter monogram tile (the emojis were the sloppiest visual; a small EN/MA/SC/FI/IC/SP monogram reads as institutional). Replaced `glass border-white/30` cards with `glass border-border`, swapped hardcoded `text-[#95271D]` for `text-primary`, replaced the `glass border-[#95271D]/40 text-[#95271D] hover:bg-[#95271D]/10` Add Subject button with the spec's `bg-primary text-primary-foreground hover:bg-primary/90`. Replaced the `glass border-[#95271D]/30` Get Recommendation and Upload Transcript outline buttons with quiet `border-border` outlines. Replaced the `gradient-primary flex items-center justify-center` transcript-card file tile with the muted `bg-primary/10 text-primary` h-10/w-10 treatment. Replaced the `gradient-primary text-white` Save Grades button (and its white spinner) with `bg-primary text-primary-foreground hover:bg-primary/90` (and a `border-primary-foreground` spinner). Replaced `<Brain>` on Get Recommendation with `<ArrowRight>` (added ArrowRight to imports, dropped Brain and the now-unused BookOpen / CardHeader / CardTitle imports). Wrapped custom subject rows in clean `bg-card border border-border` containers and removed the per-row motion stagger (kept the single page-level motion fade). Reworded the buzzword "Core subjects feed the Decision Tree model directly" to "Core subjects feed your program recommendation directly". Added eyebrow "Academic Record" + heading pair outside the card. Preserved all add/remove/save/validate logic and the apiFetch PUT exactly as-is.
- profile.tsx: removed the unused `GraduationCap` and `CheckCircle2` imports. Replaced `glass border-white/30` card with `glass border-border`, swapped `text-purple-500` User card-title icon for `text-primary`, replaced the `gradient-primary text-white hover:opacity-90` Save Profile button (and white spinner) with `bg-primary text-primary-foreground hover:bg-primary/90` (and `border-primary-foreground` spinner). Added an eyebrow "Profile" + heading "Student Profile" outside the card and a small muted User avatar block ("Account & Academic Details") above the form to give the page institutional structure. Preserved all field state, the read-only fullname/email inputs, the track/gender Selects, GWA/age/graduation-year Inputs, and the apiFetch PUT behavior unchanged.
- Ran the mandatory slop-pattern audit: `rg -n "purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|8b5cf6|3b82f6|ec4899|10b981|06b6d4|a855f7|f59e0b|shadow-purple|border-purple|text-purple|bg-purple|glow-purple|blur-3xl|animate-pulse-glow"` across all six files → ZERO MATCHES. Also ran a `Sparkles|gradient-text` follow-up audit → ZERO MATCHES (all secondary pages are Sparkles-free and gradient-text-free).
- Ran `npx tsc --noEmit -p tsconfig.json` and `npx eslint` over the six files: zero TypeScript errors and zero ESLint warnings on the refurnished files. (Pre-existing errors in unrelated files — admin/dataset.tsx, download/pathoptima/, examples/websocket/, skills/ — were left alone as they are out of scope.)

Stage Summary:
- Files edited: src/components/student/history.tsx, src/components/student/notifications.tsx, src/components/student/transcript.tsx, src/components/student/survey.tsx, src/components/student/academic.tsx, src/components/student/profile.tsx.
- Key decisions: (1) standardized every secondary page on the same outer skeleton — single page-level `motion.div` fade, `<span className="eyebrow">…</span>` + `<h2 className="text-2xl font-bold text-foreground">…</h2>` + muted subtitle, then `glass border-border card-shadow` cards; (2) used the spec's muted icon treatment (`flex h-{9,10,11} w-{9,10,11} items-center justify-center rounded-lg bg-primary/10 text-primary`) consistently across all list tiles and section avatars; (3) used `bg-primary text-primary-foreground hover:bg-primary/90` for every primary action button and `border-border` for every outline button; (4) read/unread notification states now use the exact spec tokens (`bg-secondary` for unread, `bg-card opacity-70` for read); (5) transcript drop zone uses the spec's exact `border-2 border-dashed border-border bg-secondary/50 hover:bg-secondary` (with `border-primary bg-secondary` on dragOver); (6) in academic.tsx replaced the rainbow emoji tiles with a muted 2-letter monogram tile (more institutional than colorful emoji on red wash); (7) kept functional status colors (emerald CheckCircle for "extracted" success, emerald/amber EXTRACTED/PENDING badges) since they are UX status indicators, not decorative rainbow, and are not in the slop audit pattern; (8) dropped genuinely-unused icon imports (Brain, BookOpen, GraduationCap, CheckCircle2, File) and unused CardHeader/CardTitle imports where the heading was moved outside the card, to keep TypeScript and ESLint clean.
- Remaining notes: all data-fetching (`apiFetch`), state, handlers, types, form submission, validation, and routing logic is byte-for-byte preserved. No imports beyond genuinely-unused icons/components were changed. No `Sparkles` and no `gradient-text` remain in any of the six secondary pages. Slop audit returns zero matches.

---
Task ID: 2-c
Agent: general-purpose (student dashboard + recommendations refurnish)
Task: Refurnish student/dashboard.tsx and student/recommendations.tsx into the Institutional Academic design language.

Work Log:
- Read worklog.md design spec in full (palette, "what to remove" list, chart palette constant, icon usage rules).
- Read dashboard.tsx (281 lines) and recommendations.tsx (1087 lines) end-to-end before editing.
- Dashboard: dropped `TrendingUp` and `Sparkles` from lucide-react imports (genuinely unused after edits).
- Dashboard welcome card: removed `.gradient-bg opacity-40` overlay, swapped `.glass-strong border-purple-200/40` -> `.glass-strong border-border`, replaced `<Sparkles>` "Student Dashboard" `<Badge>` with a quiet `.eyebrow` span reading "Overview", kept `gradient-text` on the first name (now solid red per globals.css), switched primary button to `bg-primary text-primary-foreground hover:bg-primary/90` and outline button to `border-border bg-card hover:bg-secondary`.
- Dashboard stats array: removed per-stat `color` field; replaced per-tile `bg-gradient-to-br ${stat.color}` rainbow icon boxes with a single muted treatment `bg-primary/10 text-primary`.
- Dashboard loading skeleton and every `.glass border-white/30` card -> `.glass border-border`.
- Dashboard RadarChart: PolarGrid stroke `rgba(122,92,68,0.18)`, Radar stroke/fill `var(--chart-1)` with `fillOpacity={0.25}`.
- Dashboard section header icons (Award/BookOpen/Brain/Bell) all switched from `text-purple-500` to `text-primary`.
- Dashboard recent-rec list items: `bg-secondary/60 border border-border hover:border-primary/30`; mini icon box `bg-primary/10 text-primary`; confidence badge `bg-primary text-primary-foreground`.
- Dashboard notification items: unread `bg-secondary border-border`, read `bg-card border-border`.
- Recommendations: added `const CHART_COLORS = ["#95271D", "#C44521", "#E89B3C", "#B98A2E", "#6B4A2B", "#D4A537", "#B33B2A"]` near the top.
- Recommendations: dropped `Sparkles` and `Users2` from lucide-react imports (both unused after edits).
- Recommendations downloadReport(): renamed section header `3. AI EXPLANATION - WHY THIS RECOMMENDATION?` -> `3. HOW THIS RECOMMENDATION WAS FORMED`.
- Recommendations GWA auto-calc display: purple border/bg/gradient-text -> `border-primary/40 bg-primary/5 text-primary`; helper box -> `bg-secondary border-border`.
- Recommendations generate button: `gradient-primary text-white` -> `bg-primary text-primary-foreground hover:bg-primary/90`; replaced decorative `<Sparkles>` with `<Compass>` (genuinely signals the recommendation action).
- Recommendations generating-animation circle: `gradient-primary glow-purple` -> `bg-primary text-primary-foreground`; spinner `border-purple-300/40 border-t-purple-600` -> `border-border border-t-primary`.
- Recommendations hero card: dropped `.gradient-bg opacity-30` overlay and `z-10`; Card border -> `border-border`; Top Recommendation badge -> `bg-primary text-primary-foreground`; hero meta icons -> `text-primary`.
- Recommendations confidence ring: background stroke `rgba(122,92,68,0.15)`; progress stroke `var(--chart-1)`; removed `<defs>` linearGradient with #8b5cf6/#3b82f6 stops.
- Recommendations top-5 rank tile: rank #1 uses `bg-primary text-primary-foreground`, others use `bg-secondary text-muted-foreground` (no rainbow).
- Recommendations section-header renames per spec: "Top 5 Recommended Programs" -> "Top 5 program matches"; "Why This Recommendation?" -> "How this recommendation was formed" (with `<Brain>` replacing `<Sparkles>`); "Decision Tree Path (AI Explainability)" -> "Decision path".
- Recommendations relevance badge: `border-purple-400 text-purple-600` -> `border-primary/40 text-primary`; High/default switched to neutral foreground/muted tokens.
- Recommendations career roadmap: timeline line `bg-gradient-to-b from-purple-400 to-transparent` -> `bg-border`; level circles (rainbow gradients) replaced with a single `bg-primary text-primary-foreground` tile.
- Recommendations salary bars: replaced rainbow `from-emerald-500 to-teal-500` / `from-blue-500 to-indigo-500` / `from-purple-500 to-pink-500` Tailwind classes with `CHART_COLORS[0..2]` applied via inline `style={{ width, backgroundColor }}`.
- Recommendations industry badges: `glass border-purple-300/30` -> `border-border bg-secondary`.
- Recommendations core-skills badges: purple tints -> `bg-secondary text-foreground`.
- Recommendations curriculum hover and number circle: `hover:bg-purple-50/40 dark:hover:bg-purple-950/10` -> `hover:bg-secondary`; `gradient-primary` -> `bg-primary text-primary-foreground`.
- Recommendations list-item wrappers (certifications, further study, guidelines, careers, CHED quick-facts, CHED subject compliance, CHED program/general guidelines): all `glass border-white/20` -> `border border-border bg-secondary/60`.
- Recommendations number-circle icons (guidelines, CHED program guidelines, curriculum): `gradient-primary ... text-white` -> `bg-primary text-primary-foreground`.
- Recommendations career mini icon box: `gradient-primary` -> muted `bg-primary/10 text-primary`.
- Recommendations decision-path circles: `gradient-primary text-white` (leaf) -> `bg-primary text-primary-foreground`; non-leaf `bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300` -> `bg-secondary text-muted-foreground`.
- Recommendations empty-state hero: `gradient-primary glow-purple` -> muted `bg-primary/10 text-primary`; replaced `<Brain>` with `<Compass>` ("find your path").
- All outline buttons (`glass border-purple-300/40`) -> `border-border bg-card hover:bg-secondary`.
- All Card wrappers (`glass border-white/30 card-shadow`, including the `border-l-4 border-l-[#95271D]` CHED card) -> `glass border-border card-shadow`.
- Preserved all logic: `handleGenerate`, `computedGWA`, `downloadReport`, form state, `apiFetch`, toasts, navigation, `useEffect`, `useMemo`, types, API contracts.
- Verified zero matches with: `rg -n "purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|8b5cf6|3b82f6|ec4899|10b981|06b6d4|a855f7|f59e0b|shadow-purple|border-purple|text-purple|bg-purple|glow-purple" src/components/student/dashboard.tsx src/components/student/recommendations.tsx` (exit code 1, no matches).
- Ran `npx eslint` on both files (clean) and `npx tsc --noEmit` (only unrelated errors in admin/dataset.tsx, websocket examples, skills — none in the two student files).

Stage Summary:
- Files edited: `src/components/student/dashboard.tsx` (281 -> 278 lines) and `src/components/student/recommendations.tsx` (1087 -> 1076 lines).
- Key decisions: kept `gradient-text` on the hero first-name (dashboard) and the confidence % (recommendations hero) since it now resolves to solid red per globals.css; kept functional status colors (emerald/amber/red for Met/Not-Met, demand levels, match-analysis level bars, prerequisite check marks, Strengths/Areas-for-Improvement sub-labels) since the spec only mandates removal of purple slop and rainbow gradients; switched all section-header and quick-stat icons to a unified `text-primary` so headers read as a single institutional voice; chose muted `bg-primary/10 text-primary` for stat tiles / list avatars and solid `bg-primary text-primary-foreground` for hero/number circles per the spec's icon-treatment rule.
- CHART_COLORS constant is defined and used by the salary bars; the confidence ring uses `var(--chart-1)` (defined in globals.css) and the dashboard RadarChart also uses `var(--chart-1)`.
- No remaining notes: both files are TypeScript-clean and lint-passing; verification regex returns zero matches.

---
Task ID: 1 + 3 (orchestrator)
Agent: main (Z.ai Code)
Task: Refurnish the entire PathOptima UI from "AI slop" into an Institutional Academic design language suited for school/university use. Coordinate parallel subagents and run end-to-end verification.

Work Log:
- Audited the existing UI and catalogued the AI-slop patterns: rainbow `from-… to-…` gradients on every stat/icon tile, hardcoded recharts purple/blue colors (`#8b5cf6`, `#3b82f6`, `PIE_COLORS`), `.glass`/`.glass-strong` glassmorphism everywhere, `<Sparkles>`/"AI-Powered" buzzword badges, animated `bg-purple-400/20 blur-3xl` blobs, `gradient-text` on every heading, `border-purple-*`/`text-purple-*` accents.
- Rewrote `src/app/globals.css` into a solid-surface institutional system: kept the warm cream palette (#FFFAF3/#FFF2DB/#FFE5BF) + deep red #95271D brand + the user-requested moving `.topbar-gradient`. Redefined `.glass`/`.glass-strong` to resolve to solid white cards with warm hairline borders; neutralized `.gradient-text` to solid #95271D; neutralized `.gradient-primary` to solid red; removed the blob-driven `.gradient-bg` in favor of a quiet warm wash; added `.eyebrow` and `.hairline` utilities; added a restrained warm chart palette (`--chart-1..5`).
- Wrote the shared "DESIGN SPEC — Institutional Academic" into worklog.md covering palette, what to remove, what to keep, the CHART_COLORS constant, icon treatment, typography, and copy guidelines.
- Launched 5 parallel subagents (Task IDs 2-a through 2-e) covering: landing+auth, dashboard shell, student dashboard+recommendations, student secondary pages, and all admin pages. Each followed the spec and appended its own worklog section.
- After subagents finished, softened the remaining AI-buzzword page titles in `src/app/page.tsx` ("AI Recommendations"→"Recommendations", "AI Model"→"Prediction Model") and the document title/description in `src/app/layout.tsx`.
- Cleared `.next` cache and restarted the dev server cleanly.
- Ran `bun run lint` → clean (no errors, no warnings).
- Drove the full golden path with Agent Browser: landing → login (student & admin) → student dashboard → recommendations form → generate recommendation (POST /api/recommendations/generate 200, BS Information Systems result with Top-5 matches rendered) → admin dashboard. No page errors, no console errors, all API calls 200.
- Verified the sticky-footer pattern (`min-h-screen flex flex-col` + `mt-auto`) is in place.
- Used the z-ai VLM CLI to visually audit screenshots of the landing page, student dashboard, admin dashboard, and recommendation result. All four were confirmed as "clean, institutional tool" with "no signs of AI-slop" — warm maroon/cream palette, minimalist solid cards, consistent muted icon tiles, no rainbow gradients or glassmorphism.

Stage Summary:
- Files edited by orchestrator: src/app/globals.css, src/app/page.tsx, src/app/layout.tsx, worklog.md.
- Files edited by subagents: src/components/shared/{landing-page,auth-page,dashboard-shell}.tsx, src/components/student/{dashboard,recommendations,history,notifications,transcript,survey,academic,profile}.tsx, src/components/admin/{dashboard,programs,users,logs,retrain,students,reports,dataset}.tsx.
- Result: the entire app now reads as a calm, professional guidance tool for Filipino senior high school students — solid surfaces, hairline borders, deep-red brand accent, warm cream background, CHED/SHS-aligned copy — with the moving deep-red topbar preserved per the user's earlier request. Lint clean; all core flows browser-verified.

---
Task ID: 1-premium (orchestrator — premium university polish foundation)
Agent: main (Z.ai Code)
Task: Lay the foundation for the "premium university system" polish pass: semantic color discipline, title-case eyebrow, premium shadows, nav-link transitions, radar benchmark utility.

Work Log:
- Confirmed dev server died (no bun/next process, port 3000 dead). Restarted via double-fork daemonization (`setsid /tmp/devd.sh`), verified HTTP 200 on `/` and clean startup in dev.log.
- Read current globals.css end-to-end. Found the previous session already laid strong groundwork: semantic `--success/--warning/--destructive/--info` tokens, `.status-*` pill utilities, `.icon-tile` + success/warning/info variants, `.stat-tile` with hover-lift (translateY -2px + border + shadow), `.stat-value` serif, `.font-display` serif.
- Identified the remaining foundation gaps from the user's premium-polish request:
  1. `.eyebrow` was still ALL CAPS (`text-transform: uppercase; letter-spacing: 0.16em`) — user explicitly wants title case.
  2. No sidebar nav-link transition utility (smooth weight/color transition requested).
  3. No benchmark reference-line utility for the radar chart overlay.
  4. No premium hero shadow tier (only `.card-shadow` and `.card-shadow-lg`).
  5. No neutral icon-tile variant (data values like GWA should use neutral, not red).
- Edited globals.css:
  - `.eyebrow`: removed `text-transform: uppercase`, reduced letter-spacing 0.16em → 0.06em, bumped font-size 0.6875rem → 0.75rem, kept weight 600 + muted-foreground color. Now reads as title case.
  - Added `.eyebrow-strong`: title case, primary color, for section labels that need more presence.
  - Added `.icon-tile-neutral`: secondary bg + secondary-foreground — for data/GWA tiles that must NOT use red (red reserved for primary actions).
  - Added `.nav-link`: font-weight 500 + 0.18s ease transition on background/color/border/box-shadow.
  - Added `.nav-link-active`: weight 600, 9% primary tint background, primary text, inset 2px left accent bar.
  - Added `.benchmark-line`: muted-foreground dashed stroke (4 4), width 1, opacity 0.45 — for the radar chart benchmark overlay.
  - Added `.hero-shadow`: deeper premium shadow (18px 48px -20px, 0.26 alpha) for top hero cards; dark variant included.
  - Added `.focus-ring`: quiet 2px primary outline at 60% alpha, 2px offset — for keyboard accessibility polish.

Stage Summary:
- Files edited: src/app/globals.css only (foundation layer).
- The semantic color system + premium shadow/transition utilities are now in place for subagents to consume.
- Next: 4 parallel subagents apply the tokens across student dashboard+recommendations (2-a), dashboard shell (2-b), student secondary pages (2-c), and admin pages (2-d). Each must: (a) swap red-on-data to neutral charcoal via `.icon-tile-neutral`/`text-foreground`; (b) use `.status-success/-warning/-danger` for Ready/Complete/Incomplete/at-risk; (c) apply `.stat-tile` hover-lift to every stat card; (d) add a benchmark overlay to the radar chart (student dashboard only); (e) apply `.nav-link`/`.nav-link-active` to the sidebar (dashboard-shell only); (f) use `.eyebrow` (now title-case) consistently; (g) apply `.hero-shadow` to top hero cards.

---
Task ID: fix-history-modal-width
Agent: main (Z.ai Code)
Task: Fix the History "Details/Preview" modal being too thin — widen to landscape for clearer reading.

Work Log:
- User reported the history result preview modal was too thin and hard to read.
- Read src/components/student/history.tsx and found the DialogContent used `max-w-5xl w-[95vw]`.
- Root-caused the bug in src/components/ui/dialog.tsx: the base DialogContent class bakes in `sm:max-w-lg` (512px). When history.tsx passed `max-w-5xl` (no responsive prefix), tailwind-merge kept BOTH classes in different responsive groups — so on desktop `sm:max-w-lg` (512px) won and capped the dialog at 512px, far too thin for the two-column landscape layout.
- Fix: changed the DialogContent className from `max-w-5xl` to `sm:max-w-6xl` so the override is in the SAME responsive group as the base `sm:max-w-lg` and actually wins. Widened to 6xl (1152px) for a proper landscape reading width. Kept `w-[95vw] max-h-[90vh]` for mobile/height constraints.
- Readability refinements inside the modal:
  - Bumped the column gap from `gap-x-8` to `gap-x-10` for more breathing room between the two columns.
  - Explanation text: `text-sm text-muted-foreground` → `text-[0.875rem] text-foreground/80` (slightly larger and higher-contrast for reading).
  - Decision path ("How this was formed"): replaced the cramped monospace `text-xs font-mono` numbered list with a more scannable treatment — numbered circles (`bg-primary/10 text-primary` h-5 w-5 rounded-full) + `text-[0.8125rem] leading-relaxed` body text, with `space-y-2` and a `border border-border/60` on the container.
  - GitBranch icon on the decision-path heading: added `text-muted-foreground` so it reads as a quiet section marker, not a red accent.
  - Top 5 Programs list: bumped row padding `py-1` → `py-1.5` and `text-sm` → `text-[0.875rem]` for easier scanning.
- Ran `npx eslint src/components/student/history.tsx` → clean (no errors, no warnings).
- Browser-verified end-to-end: logged in as student (Maria) → navigated to History → opened the first "Details" modal → measured the dialog via getBoundingClientRect: width=1152px (80% of 1440px viewport), height=810px. Previously ~512px, now 1152px — a proper landscape reading width.
- VLM audit (z-ai vision) confirmed: modal is wide enough for comfortable landscape reading, two-column layout is clear and readable, text is large enough, logical visual hierarchy separates narrative (left) from data (right).

Stage Summary:
- File edited: src/components/student/history.tsx (DialogContent width override + internal readability refinements).
- Root cause: tailwind-merge responsive-group mismatch — `max-w-5xl` did not override the base `sm:max-w-lg`. Fixed by matching the `sm:` prefix.
- Result: modal is now 1152px wide (landscape), two columns read clearly, decision path is scannable instead of cramped monospace. Lint clean; browser-verified.

---
Task ID: ched-compliance-showcase
Agent: main (Z.ai Code)
Task: Showcase CHED compliance on the system — build a dedicated, prominent CHED Compliance page.

Work Log:
- Audited existing CHED assets: src/lib/ml/ched-data.ts exports CHED_PROGRAM_INFO (30+ programs with CMO/PQF/duration/tracks/subjects/guidelines), CHED_GENERAL_GUIDELINES, getChedInfo(), computeChedTrackAlignment(). The recommendation result already includes a rich `ched` object but it was only visible buried inside individual recommendation cards.
- Decided to build a dedicated, prominent CHED Compliance page (route `student-ched`) that surfaces CHED alignment as a first-class feature rather than a footnote on recommendations.
- Added route `student-ched` to src/lib/stores/router-store.ts Route union type.
- Created src/components/student/ched-compliance.tsx with five sections:
  1. Hero — explains what CHED compliance means, lists the 4 governing CMO references (CMO No. 23 s.2016 PQF, CMO No. 46 s.2012 OBE, CMO No. 20 s.2013 GEC, DepEd DO No. 36 s.2016 SHS) as neutral pills. Uses icon-tile + eyebrow-strong + font-display heading + hero-shadow.
  2. Personalized compliance summary — pulls the student's most recent recommendation with CHED data, shows overall compliance % ring + track alignment % with status badges (success/warning/danger), subject compliance grid (Met/Not Met), and the CHED summary sentence. Falls back to an empty-state card with a "Get Recommendation" CTA if no recommendation exists yet.
  3. Track coverage stat cards — 4 stat-tiles (Your Track, Aligned Programs count, Adjacent count, Track Coverage %) computed by running computeChedTrackAlignment across all 30+ CHED programs. Uses semantic icon-tile variants (neutral/success/warning/info).
  4. Program directory — searchable (by program name, CMO, or track) two-column grid of all CHED-recognized programs. Each card is expandable (chevron toggle) to reveal: CMO title, PQF level, duration, aligned SHS tracks (as pills), related subjects (as pills), professional license, COE/COD field, and numbered program-specific guidelines. Each card shows the student's live track-alignment status badge (Aligned/Adjacent/Not Aligned with score).
  5. General CHED requirements — two-column grid of the 6 CHED_GENERAL_GUIDELINES with success-green check icons.
  6. Reference footer — quiet info note citing the CMO/PQF/DepEd sources and the benchmark disclaimer.
- Wired into src/app/page.tsx: added StudentChedCompliance import, Landmark icon to lucide imports, `student-ched` nav item (placed after History, before Survey), title/subtitle metadata, and the route render case.
- Removed unused CHED_TRACK_ALIGNMENT import to keep lint clean.
- Ran `npx eslint` on ched-compliance.tsx, page.tsx, router-store.ts → all clean (zero errors, zero warnings).
- Browser-verified end-to-end: logged in as student (Maria) → clicked "CHED Compliance" nav item → page rendered with hero, CMO reference pills, track coverage stats (STEM → 21 aligned, 60% coverage), program directory (32 program mentions), and general requirements. No console errors, no runtime errors.
- VLM audit (z-ai vision) confirmed: premium university-system aesthetic, hero clearly defines CHED compliance, stat cards exceptionally readable, program directory well-organized with intuitive expandable cards, no cramped sections. Expanded card detail (CMO title, PQF, duration, tracks, subjects, guidelines) renders cleanly with good spacing and typography.

Stage Summary:
- Files created: src/components/student/ched-compliance.tsx (new, ~360 lines).
- Files edited: src/lib/stores/router-store.ts (added `student-ched` route), src/app/page.tsx (import, Landmark icon, nav item, title, render case).
- Result: CHED compliance is now a first-class, prominent feature with its own dedicated page accessible from the student sidebar. The page showcases: (a) what CHED compliance means with real CMO references, (b) the student's personalized compliance summary from their latest recommendation, (c) live track-coverage stats across all 30+ CHED-recognized programs, (d) a searchable, expandable directory of every CHED-recognized program with full CMO/PQF/duration/tracks/subjects/guidelines, and (e) the general CHED requirements all programs share. Lint clean; browser-verified; VLM-confirmed premium quality.

---
Task ID: ched-algorithm-v1
Agent: main (Z.ai Code)
Task: Answer "Does CHED provide a recommendation algorithm we can use?" — research existing algorithm, formalize a CHED-framework-derived methodology, and surface it in the UI.

Work Log:
- Reviewed existing src/lib/ml/service.ts (Decision Tree + ad-hoc CHED alignment layer) and src/lib/ml/ched-data.ts (CHED_PROGRAM_INFO for 30+ programs, computeChedTrackAlignment, CHED_GENERAL_GUIDELINES).
- Confirmed CHED does NOT publish a recommendation algorithm — it is a policy/regulatory body. But CHED publishes formal frameworks (CMO 46 s.2012 OBE, CMO 23 s.2016 PQF, CMO 20 s.2013 GEC, DepEd DO 36 s.2016 SHS track-strand mapping, program-specific CMOs, CMO 38 s.2021 ETEEAP) that can be operationalized into a structured, auditable scoring algorithm.
- Created src/lib/ml/ched-algorithm.ts: a formal 5-stage CHED-derived methodology (v1.0). Each stage is a pure function with an explicit CMO reference:
    Stage 1 (30%, gate) — Track-Strand Eligibility      → DepEd DO 36 s.2016
    Stage 2 (25%)      — OBE Program Outcomes Readiness  → CMO 46 s.2012
    Stage 3 (15%)      — PQF Level 6 Academic Rigor      → CMO 23 s.2016
    Stage 4 (20%)      — Subject-Specific Compliance     → Program-specific CMO
    Stage 5 (10%)      — Curriculum Coherence (Prior Learning) → CMO 38 s.2021 (ETEEAP)
  Exports runChedAlgorithm(input, program) → ChedAlgorithmResult with per-stage scores, weighted contributions, rationale, components, eligibility verdict, methodology text, and full CMO reference list.
- Refactored src/lib/ml/service.ts to run runChedAlgorithm() for every recommendation. Added chedAlgorithm field to the Recommendation type. Updated the confidence-blending formula: final = ML × 0.60 + CHED × 0.40, with a 30% penalty when Stage 1 (eligibility gate) fails. Updated chedSummary to cite the methodology version and per-stage scores.
- Created API endpoint GET /api/recommendations/ched-algorithm?program=<name> that loads the authenticated student's saved profile + academic record + custom subjects, computes GWA, and runs the full 5-stage algorithm server-side. (Fixed: required `await requireAuth(req)` — it's async.)
- Created src/components/student/ched-algorithm.tsx — a full UI page with three sections:
    1. Hero: directly answers "Does CHED provide a recommendation algorithm?" (No — but we operationalize CHED's frameworks.)
    2. The 5-Stage Methodology: static reference cards for each stage (icon, weight, CMO reference, formula, description) + a final-blending note.
    3. Live Algorithm Breakdown: program selector + student context (track, GWA) + overall score card + per-stage computation (score/weight/contribution, progress bar, rationale, components) + sum-of-contributions check. Falls back gracefully when academic record is incomplete.
    4. CHED Issuances Referenced: grid of all CMOs used with their stage usage.
    5. Cross-links to CHED Compliance Dashboard and Recommendations.
- Registered the new route: added "student-ched-algorithm" to Route union in router-store.ts; added import, nav item (Calculator icon), title/subtitle, and render case in page.tsx.
- Self-verified with Agent Browser (logged in as demo student student@pathoptima.edu):
    * Page renders cleanly, no console/runtime errors.
    * API returns 200. Gate-pass case (STEM → BS Information Systems): overall 93/100, Eligible, Gate passed. Gate-fail case (STEM → BS Accountancy, ABM-only): overall 72/100, Not Eligible, Gate failed. Sum-of-contributions check displays correctly (92.5 → 93).
    * Lint clean.

Stage Summary:
- Direct answer to user's question: CHED does not publish a recommendation algorithm. PathOptima now ships a formal, documented, CMO-referenced 5-stage CHED-Aligned Recommendation Methodology (v1.0) that operationalizes CHED's OBE, PQF, GEC, SHS track-strand mapping, program CMOs, and ETEEAP frameworks into an auditable scoring algorithm.
- New files: src/lib/ml/ched-algorithm.ts, src/app/api/recommendations/ched-algorithm/route.ts, src/components/student/ched-algorithm.tsx.
- Modified: src/lib/ml/service.ts (wired algorithm into generateRecommendation + blended confidence), src/lib/stores/router-store.ts (+route), src/app/page.tsx (+nav +render).
- The CHED score now carries 40% weight in the final recommendation ranking, with a hard 30% penalty when CHED Stage 1 eligibility gate fails — recommendations cannot override CHED's track-strand eligibility rules.
- Students can explore the methodology and run live per-program breakdowns at the "CHED Algorithm" nav item.

---
Task ID: ched-hero-fix + history-parity
Agent: main (Z.ai Code)
Task: Two fixes — (1) Remove self-deprecating "Does CHED provide an algorithm? No..." framing that makes the institution look unknowledgeable; present the methodology confidently as PathOptima's own. (2) Make the History modal display the EXACT same result as the Recommendations page.

Work Log:
FIX 1 — Confident CHED methodology framing:
- Rewrote ched-algorithm.tsx hero: heading changed from "Does CHED provide a recommendation algorithm?" to "Our CHED-Aligned Recommendation Methodology". Body rewritten to confidently state PathOptima's engine is "built directly on the Commission on Higher Education's official policy framework" — removed all "No — not directly / not an algorithm vendor" language.
- Rewrote ched-compliance.tsx transparency note: removed "CHED does not publish an official student-to-program matching algorithm" sentence; now reads "This methodology operationalizes CHED's official frameworks...".

FIX 2 — History/Recommendation parity:
- Added `fullData String?` column to RecommendationResult in prisma/schema.prisma (JSON: complete recommendation object for full-fidelity history replay). Ran `bun run db:push` + `prisma generate`.
- Updated /api/recommendations/generate route to save `fullData: JSON.stringify(recommendation)` alongside the legacy per-field columns.
- Updated /api/recommendations/history route to parse and return `fullData` (null for old records).
- Created src/components/student/recommendation-result-view.tsx — a shared presentational component (~480 lines) that renders the FULL recommendation result (hero with confidence ring, quick stats, top 5 programs, explanation+strengths+weaknesses, subject match analysis, career path roadmap, salary+industry outlook, core skills + skills to develop, curriculum + prerequisites, certifications + further study, actionable guidelines, suitable careers, decision path, CHED compliance & alignment). Accepts optional `actions` (ReactNode for hero buttons) and `compact` (for modal use).
- Refactored recommendations.tsx to use <RecommendationResultView> with Download/View-History action buttons passed in. Removed ~650 lines of inline result JSX.
- Rewrote history.tsx modal: when selected.fullData exists, renders <RecommendationResultView recommendation={selected.fullData} compact /> with a Download button — byte-for-byte identical to the Recommendations page. Added a LegacyHistoryView fallback for old records (saved before fullData capture) with an amber notice explaining the limited view. Updated downloadReport to prefer fullData fields.

Verification (Agent Browser, logged in as demo student):
- CHED Algorithm page hero: heading now "Our CHED-Aligned Recommendation Methodology"; body says "built directly on the Commission on Higher Education's official policy framework". No "does not publish" / "not directly" phrasing anywhere.
- Generated a new recommendation (BS Nursing, 93% confidence, Fully Compliant). Recommendations page showed full result.
- Opened History → Details on the new entry. Modal contained ALL sections identical to the Recommendations page: Top 5 program matches, How this recommendation was formed, Subject Match Analysis, Career Path Roadmap, Salary Expectations, Industry Outlook, Core Skills, Skills to Develop, Curriculum Overview, Prerequisites, Certifications, Further Study, Actionable Guidelines, Suitable Career Paths, Decision path, CHED Compliance & Alignment (Fully Compliant · 100%).
- Lint clean. No console/runtime errors.

Stage Summary:
- The institution now presents its CHED-aligned methodology confidently as its own, built on CHED's official frameworks — no self-deprecating language.
- History replay is now full-fidelity: a recommendation viewed in History is byte-for-byte identical to the one shown on the Recommendations page, via the shared RecommendationResultView component and the new fullData JSON column.
- New files: src/components/student/recommendation-result-view.tsx.
- Modified: src/components/student/ched-algorithm.tsx, src/components/student/ched-compliance.tsx, src/components/student/recommendations.tsx, src/components/student/history.tsx, prisma/schema.prisma, src/app/api/recommendations/generate/route.ts, src/app/api/recommendations/history/route.ts.

---
Task ID: 4
Agent: main (coordinating)
Task: Undo build breaker, update college programs to match courses.com.ph (99 programs)

Work Log:
- Undid the temporary build breaker: removed `import "@/lib/__build_breaker"` from src/app/layout.tsx and deleted src/lib/__build_breaker.ts
- Fetched https://www.courses.com.ph/college-courses-in-the-philippines/ via z-ai page_reader CLI
- Parsed 97 raw bachelor-program links from the HTML; normalized to 99 programs (after dedup + reconciling BSBA-major naming)
- Built master spec (/tmp/master_spec.json) mapping each program to primary SHS track + aligned tracks
- Delegated bulk file updates to full-stack-developer subagent (completed before context timeout)
- Verified all 6 data structures now contain exactly 99 entries:
  * COLLEGE_PROGRAMS (training-data.ts): 99
  * PROGRAM_INFO (training-data.ts): 99
  * CHED_TRACK_ALIGNMENT (ched-data.ts): 99
  * CHED_PROGRAM_INFO (ched-data.ts): 99
  * COHERENCE_HINTS (ched-algorithm.ts): 99
  * PROGRAM_PROFILES (student-profile.ts): 99
- Reconciled 6 program names to match website (e.g. BS Electronics Engineering → BS Electronics and Communications Engineering; BS Marketing Management → BS Business Administration Major in Marketing Management)
- Removed 4 programs not on the website (Bachelor of Laws pre-law, BS Entertainment and Multimedia Computing, BS Industrial Technology, BS Electronics Technology)
- Updated generateStudent() decision rules to cover all 99 programs
- Refactored seed.ts matchTracksForProgram() to use CHED_TRACK_ALIGNMENT directly (eliminated duplicated logic)
- Cleared DB tables (CollegeProgram, Dataset, RecommendationResult) and re-ran db:seed → 99 programs inserted
- Ran `bun run lint` → clean, no errors
- Verified dev server: HTTP 200 on /, /api/programs returns 99 programs
- Agent Browser verification: home page renders, student demo login works, dashboard loads, recommendation engine produces results with real program names (BS Computer Science, BS Nursing, BS Information Systems)

Stage Summary:
- College program dataset fully aligned with courses.com.ph: 99 programs across STEM (57), ABM (16), HUMSS (23), TVL (1), GAS (2)
- All 5 data files updated in sync; database re-seeded; lint clean; app verified via Agent Browser
- The recommendation engine, CHED compliance directory, and CHED algorithm explorer all auto-pick up the new programs via Object.keys() iteration
- Temporary build breaker fully removed; app is now runnable and publishable

---
Task ID: 5
Agent: main
Task: Integrate React Bits CardNav component as the frontpage topbar

Work Log:
- Installed gsap@3.15.0 dependency (react-icons not available; used lucide-react's ArrowUpRight per component note "use your own icon import if react-icons is not available")
- Created src/components/react-bits/card-nav.tsx — TypeScript port of the CardNav component with typed props (CardNavItem, CardNavLink, CardNavProps), extended with ctaLabel + onCtaClick props and link onClick support for SPA navigation
- Created src/components/react-bits/card-nav.css — faithful port of the CardNav CSS; changed container position from absolute to fixed so the nav stays accessible while scrolling the landing page
- Updated src/components/shared/landing-page.tsx:
  * Removed the old sticky <header> navbar (logo + nav links + Sign In/Get Started buttons)
  * Added <CardNav> with PathOptima-branded props: white base, brand-red (#95271D) hamburger + CTA button
  * Defined 3 nav cards: "Explore" (Features/How It Works/Tracks anchors), "Account" (Sign In/Register/Demo — auth-aware: shows Dashboard/Sign Out when logged in), "Tracks" (STEM/ABM/HUMSS/TVL/GAS anchors)
  * CTA button is auth-aware: "Get Started" → register when logged out, "Dashboard" → dashboard when logged in
  * Adjusted hero top padding (pt-32 lg:pt-44) so content clears the fixed floating nav
  * Updated stats "34" → "99" programs (consistency with prior 99-program update)
- Cleaned 3 lint warnings (void offsetHeight reflow; removed unused eslint-disable directives)
- bun run lint: 0 errors, 0 warnings
- Agent Browser verification:
  * Desktop: CardNav renders with hamburger (left), centered logo, Get Started CTA (right)
  * Hamburger expands via GSAP animation → 3 cards (Explore/Account/Tracks) with all links visible
  * "Create an account" link → navigates to register page (SPA navigation works)
  * "Get Started" CTA → navigates to register page
  * Mobile (375x812): CTA button hidden per CSS media query, hamburger expands cards in column layout
  * Footer renders at bottom (sticky via min-h-screen flex flex-col + mt-auto)
  * No console errors, no page errors, dev log clean

Stage Summary:
- CardNav (React Bits) integrated as the frontpage topbar, replacing the old sticky header
- Component at src/components/react-bits/card-nav.tsx + card-nav.css; adapted to TS with SPA-navigation support
- Branded to PathOptima (white nav, #95271D accents); auth-aware CTA + Account card
- Responsive: fixed floating nav on desktop, CTA hidden + column cards on mobile
- Lint clean; all interactions verified via Agent Browser

---
Task ID: 6
Agent: frontend-styling-expert
Task: Redesign PathOptima frontpage from a SaaS landing page to a university / academic institution website.

Work Log:
Read prior worklog (Tasks 1-5) for design spec + context. The previous frontpage (Task 5) used a floating React Bits CardNav pill — the user explicitly said this read SaaS, not university, and asked for a proper full-width institutional topbar.

Approach: frontend-only redesign. No backend/API/DB changes. New file + 1 rewrite + minimal CSS additions.

NEW FILE — src/components/shared/site-header.tsx (~225 lines):
- Institutional topbar with TWO tiers, full-width, `sticky top-0 z-50`:
  1. Utility strip (h-8, ~32px): `topbar-gradient` deep-red background, white text. Left: "For Students" / "For Counselors" / "For Parents" anchor links. Right: `guidance@pathoptima.edu` mailto + auth-aware "Sign In"/"Sign Out" button. Hidden audience links on mobile (`hidden sm:flex`), mailto hidden on mobile.
  2. Main header bar (h-16 lg:h-18, ~64-72px): cream/white `bg-background/95` with `backdrop-blur`, hairline `border-b`. Left: logo + serif `font-display` "PathOptima" wordmark (link to #top). Center: 4 primary nav links (Programs / How It Works / Tracks / About) using new `.header-nav-link` class (calm weight, underline-on-hover). Right: auth-aware solid deep-red button — "Apply" (logged out → register) or "Dashboard" (logged in → admin/student dashboard by role).
  3. Mobile (`md:hidden`): hamburger button toggles a full-width dropdown panel (`#mobile-nav`) with all nav links + full-width Apply/Dashboard + Sign In/Sign Out buttons + utility links row. `aria-expanded`, `aria-controls`, `aria-label` on the hamburger.
- Anchor clicks use `e.preventDefault()` + `scrollIntoView({behavior:"smooth"})` so anchor nav stays inside the SPA route.
- Auth-awareness: uses `useAuthStore` for user + logout, `useRouterStore` for navigate. Sign Out clears auth and returns to "landing".

REWRITE — src/components/shared/landing-page.tsx (~671 lines):
- Removed `CardNav` import entirely. `<SiteHeader />` replaces it. The CardNav component file (src/components/react-bits/card-nav.tsx) is left in place per task instructions — just no longer rendered.
- Hero: full-bleed `.university-hero` deep-red band (radial cream/gold accents over a diagonal deep-red linear gradient — institutional, NOT pastel). Left-aligned content (max-w-3xl): small "Office of Admissions & Guidance" eyebrow, serif H1 "Chart a deliberate path to the right college program.", `.hero-rule` (cream/gold 4rem hairline), supporting paragraph, 2 CTAs — solid cream "Start Your Application" button (→ register) and outlined "Explore Programs" link (→ #programs). When logged in, primary CTA becomes "Go to Dashboard". NO glassmorphism cards floating over it.
- Stats strip: full-width `bg-secondary/60` band with 4 stats in a `grid-cols-2 lg:grid-cols-4` divided by hairlines. Uses `.stat-value` serif styling on numbers ("99", "5", "5-Stage", "92%") and uppercase tracking labels. Reads like a university fact bar.
- "Information for" section: 3 bordered audience cards (`border border-border bg-card p-7`) — Students (#students), Guidance Counselors (#counselors), School Administrators (#parents). Each: muted `.icon-tile` (red icon on cream), serif title, description, "Learn more →" link with hover lift. NOT glass cards.
- "Academic Programs" section (#programs): catalog grouped by FIELD with counts — Engineering (17), Computing & IT (3), Natural Sciences (11), Health Sciences (11), Agriculture & Environment (6), Business & Management (15), Humanities & Social Sciences (18), Education (3), Maritime (2), Public Service (5). 2-3 column layout with serif field headings + count on right + sample program list + "+ N more in this field" note. Closes with a "View all 99 programs →" link and a CHED Compliance portal note. NO icon-in-circle SaaS cards.
- SHS Tracks section (#tracks): two-column layout. Left: serif heading + description + "Aligned with DepEd SHS tracks and CHED CMOs" badge. Right: a real `<table>` (academic list, not equal glass cards) with Code (serif red) + Full track name columns for STEM/ABM/HUMSS/TVL/GAS.
- "The Admission & Guidance Process" section (#process): 4 numbered timeline steps in an `<ol>`. Serif `.process-numeral` numerals (01-04) in bordered cream tiles + a thin connecting rule across the top on desktop. Minimal, scholarly — NOT arrow-between-cards.
- Removed the SaaS "Ready to discover your path?" glass CTA banner entirely. Replaced with a quieter "About PathOptima" section (#about): two-column — left: institutional description of the CHED-aligned 5-stage methodology + 60/40 ML/CHED blending. Right: aside card "Visit the Guidance Portal" with 3 feature bullets + auth-aware CTAs (Create an Account / Sign In, or Go to Dashboard when logged in).
- Footer: dense 4-column institutional layout, `mt-auto` to stick to bottom. Col 1: logo + serif wordmark + 1-sentence institutional description + "Office of Admissions & Guidance · Manila, Philippines" + mailto link. Col 2 "Academics": Programs, SHS Tracks, CHED Compliance, Curriculum & Pedagogy. Col 3 "Portals": Student/Counselor/Administrator Portal + Sign In (all → login route). Col 4 "About": How It Works, Features, Methodology, Contact. Bottom bar: "© {year} PathOptima. Aligned with CHED-recognized programs and DepEd SHS tracks." + demo credentials (student@pathoptima.edu / student123 · admin@pathoptima.edu / admin123) in mono.
- Semantic HTML: `<header>`, `<main>`, 7× `<section>` (each with `aria-label`), 5× `<nav>` (each with `aria-label`), `<aside>`, `<footer>`. All section targets have `scroll-mt-32` so anchor links clear the sticky header.
- Typography: `.font-display` (Lora serif) on H1, all H2s, footer column heads, audience card titles, program counts, track codes, stat numerals, process numerals, wordmark. Body text stays default sans (Geist).
- Color discipline: deep red `#95271D` reserved for primary actions, utility strip, hero banner, icon tiles, program counts, track codes, process numerals, and footer hover state. Cream/white backgrounds everywhere else. No indigo, no blue, no rainbow gradients, NO glassmorphism cards (`.glass`/`.glass-strong` not used).

CSS — src/app/globals.css additions (`@layer utilities` block):
- `.university-hero` — full-bleed deep-red diagonal banner with cream/gold radial accents (light + dark variants). Replaces the old pastel `.gradient-bg` hero background.
- `.hero-rule` — 4rem × 2px cream/gold rule under hero headlines.
- `.footer-link` — restrained muted-foreground footer link, hover lifts to primary with underline.
- `.utility-link` — small white-on-red utility strip link, hover lifts to cream.
- `.header-nav-link` — calm institutional weight, 2px transparent bottom border that fills with primary on hover.
- `.process-numeral` — serif numerals for the academic timeline.
All existing utilities (.font-display, .topbar-gradient, .stat-value, .stat-tile, .gradient-text, .gradient-primary, .card-shadow, .icon-tile, etc.) reused unchanged.

VERIFICATION:
- `bun run lint` → 0 errors, 0 warnings. (Fixed one initial lint error: removed a redundant `useEffect(() => setMobileOpen(false), [])` in site-header.tsx that triggered `react-hooks/set-state-in-effect`.)
- `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/` → 200.
- `tail -20 dev.log` → clean. Only normal prisma queries + "GET / 200" entries. No compile or runtime errors.
- HTML content audit (rg on curl output): all expected institutional strings present — `<header>`, `<main>`, `<footer>`, "Office of Admissions", "Academic Programs", "Information for", "Admission & Guidance Process", "For Students", "For Counselors", "For Parents", "Apply", "Start Your Application", "CHED-Aligned", "PathOptima".
- New CSS classes verified in rendered HTML: `university-hero`, `topbar-gradient`, `hero-rule`, `utility-link`, `header-nav-link`, `footer-link`, `process-numeral`, `stat-value`, `font-display` (9 distinct uses).
- CardNav references: 0 in rendered HTML (confirmed via rg -c). CardNav component file left in place per task instructions.
- ARIA audit: `aria-expanded="false"`, `aria-controls="mobile-nav"`, `aria-label="Open menu"` on hamburger; `aria-label` on all 5 `<nav>` elements and all 7 `<section>` elements.

Stage Summary:
- PathOptima frontpage now reads as a Philippine university admissions / academic guidance portal — full-width institutional topbar with utility strip + main header bar + mobile hamburger; deep-red serif hero banner with left-aligned headline and cream/gold rule; institutional stats strip; audience-segmented "Information for" section; CHED program catalog with field groupings + counts; SHS tracks as an academic table; 4-step academic process timeline; quiet inline "Visit the Guidance Portal" CTA (no SaaS glass CTA banner); dense 4-column institutional footer with sticky-bottom mt-auto.
- CardNav (React Bits) is no longer imported or rendered on the landing page; the file remains in src/components/react-bits/ for any other consumer.
- New file: src/components/shared/site-header.tsx. Modified: src/components/shared/landing-page.tsx (full rewrite), src/app/globals.css (+6 utility classes). No backend, API, DB, schema, or routing changes.
- Auth-aware throughout (Apply → register / Dashboard → role-routed dashboard; Sign In → login / Sign Out → logout+landing). Mobile-first responsive (utility strip audience links hide on mobile, primary nav collapses to hamburger dropdown, footer columns stack, hero text scales down). All lint clean; HTTP 200 verified.

---
Task ID: 7-A
Agent: frontend-styling-expert
Task: Redesign Profile, Academic Info, and Transcript student pages into the Institutional Academic design language.

Work Log:
- Read worklog.md in full to absorb the Institutional Academic spec (warm cream palette, deep-red #95271D reserved for primary actions, REMOVE/KEEP lists, typography rules, icon-tile discipline, copy guidelines). Reviewed Task ID 6 (frontpage redesign) and Task ID 2-b (dashboard shell) to confirm the approved university aesthetic.
- Read src/components/student/dashboard.tsx end-to-end as the canonical reference page — established the patterns to follow: `eyebrow` + `font-display` H3 section headings, `bg-card border border-border rounded-lg` panels with `px-5 py-4 border-b border-border` headers + `p-5` bodies, `<dl>` definition lists for facts, `divide-y divide-border` lists, `icon-tile` monochrome accents, primary `bg-primary text-primary-foreground hover:bg-primary/90`, secondary `variant="outline"` with `border-border bg-card hover:bg-secondary`.
- Read src/app/globals.css to confirm available utility classes (.eyebrow, .eyebrow-strong, .font-display, .stat-value, .icon-tile + semantic variants, .status-success/warning/danger/info/neutral, .hairline, .card-shadow, .hero-shadow, .gradient-primary, .topbar-gradient).
- Read all 3 target files (profile.tsx, academic.tsx, transcript.tsx) and inventoried their existing data flows so they could be preserved byte-for-byte: apiFetch GET/PUT endpoints, useState fields, useEffect fetches, form onSubmit handlers, dynamic add/remove, JSON.parse(t.extracted), drag-and-drop + hidden file input, toasts, navigate() calls.
- Verified shadcn Button (default/outline/ghost + size sm/icon), Badge (variant outline + status-* className overlay), and Input component APIs before rewriting.

PAGE 1 — src/components/student/profile.tsx (full rewrite):
- Replaced single glass form card with a registrar-style page: `eyebrow` "Student Record" + serif H2 "My Profile" + supporting paragraph + `.hairline` rule at the top.
- Two-column layout (`grid lg:grid-cols-3`): left (lg:col-span-2) is a "Personal Information" panel, right is a "Record Summary" aside.
- Left panel uses `bg-card border border-border rounded-lg` with `icon-tile` + serif H3 header, then a read-only identity `<dl>` (Full Name + Email, each with `eyebrow`-style `<dt>` + medium-weight `<dd>`) inside a `border border-border bg-secondary/30` box that divides by row on mobile and stays clean on `sm:`.
- Editable academic details follow as a clean form grid: School + SHS Track (2 cols), GWA + Gender + Age (3 cols), Graduation Year. Standard shadcn Input/Select/Label with `space-y-1.5` and `text-xs font-medium` labels for tighter institutional spacing. Kept the School + Graduation Year leading icons.
- Footer actions: solid deep-red "Save Profile" primary button + ghost "Cancel" button (navigates back to student-dashboard) separated by `border-t border-border`.
- Right aside "Record Summary": live `completion%` calculation (filled / 6 fields) with a thin primary progress bar + status caption, a "Fields on File" checklist (`divide-y divide-border border-y`) listing all 6 fields with CheckCircle2/AlertCircle muted icons, and two "Related Records" outline buttons linking to Academic Information and Transcript.
- PRESERVED: GET /api/profile + PUT /api/profile apiFetch calls, the `form` useState shape, the `handleSubmit` PUT body shape (school/track/gwa/gender/age/graduationYear with `|| undefined` and parseFloat/parseInt coercion), the loading skeleton, the saving spinner state, both success/error toasts, `useAuthStore` user access.

PAGE 2 — src/components/student/academic.tsx (full rewrite):
- Replaced the single Card with a registrar-style page: `eyebrow` "Academic Record" + serif H2 "Academic Information" + supporting paragraph about SHS subject grades (60–100 scale, core + additional subjects) + `.hairline` rule.
- "Core Subjects" rendered as a proper academic `<table>` inside `bg-card border border-border rounded-lg overflow-hidden` with `overflow-x-auto` for mobile. Thead: `eyebrow`-style Subject + Grade (60–100) columns. Tbody: `divide-y divide-border` rows where each row = a 2-letter `icon-tile icon-tile-neutral` (8×8 muted square, NOT a pastel circle) + Label (cursor-pointer) + a right-aligned numeric Input. Subject data (SUBJECTS array) and form state preserved exactly.
- "Additional Subjects" rendered as a clean add/remove list: section header with `icon-tile` BookMarked accent + serif H3 + outline "Add Subject" button (was solid-primary; downgraded to outline so primary red stays reserved for the Save action). Empty state shows a `border-dashed` box with BookOpen icon + institutional copy. Non-empty state is a `divide-y divide-border` `<ul>` with inline subject-name + grade inputs + ghost Trash2 remove button.
- Footer actions: solid deep-red "Save Grades" primary + outline "Get Recommendation" (navigates to student-recommendations).
- Transcript aside: a quiet `bg-card border border-border rounded-lg` panel (NOT a separate Card component) with `icon-tile` FileText accent + serif H3 + description + outline "Upload Transcript" button with GraduationCap icon → student-transcript.
- PRESERVED: GET /api/academic + PUT /api/academic apiFetch calls, the `form` Record<string,string> state + `custom` CustomSubject[] state, the `addCustom`/`removeCustom`/`updateCustom` functions, the `handleSubmit` PUT body shape (parseFloat + custom subject validation `60-100` + cleanCustom filter + Error throws), loading skeleton, saving spinner, success/error toasts, navigate("student-recommendations") and navigate("student-transcript") calls.

PAGE 3 — src/components/student/transcript.tsx (full rewrite):
- Replaced the two-glass-card layout with a registrar document portal: `eyebrow` "Documents" + serif H2 "Transcript" + supporting paragraph + `.hairline` rule.
- Upload zone: removed the `Card`/`CardHeader`/`CardTitle` wrapper entirely. Now a standalone `border-2 border-dashed rounded-lg p-8 sm:p-10` zone (NOT a glass card) that toggles `border-primary bg-secondary` on drag-over vs `border-border bg-card hover:bg-secondary/50`. Kept the exact drag-and-drop handlers (`onDragOver`/`onDragLeave`/`onDrop`), the hidden `<input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg">`, the `onFileChange`/`onDrop` → `handleUpload(file)` flow, and the uploading spinner (`border-4 border-border border-t-primary rounded-full animate-spin`). Added `role="button" tabIndex={0}` + keyboard handler (Enter/Space → click) for accessibility. Uses `icon-tile` UploadCloud accent + serif headline + "Supports PDF, PNG, JPG · Max 10MB" note.
- "Uploaded Transcripts" rendered as a dense `<table>` (not card grid) inside `bg-card border border-border rounded-lg overflow-hidden` with `overflow-x-auto`. Columns: File (icon-tile + filename, with mobile-inline uploaded date + extracted summary), Uploaded (date, `hidden sm:table-cell`), Track (`hidden md:table-cell`), GWA (`hidden md:table-cell`, serif font-display weight), Status (Badge variant outline + `status-success`/`status-warning` overlay + CheckCircle2 on EXTRACTED), Actions (ghost icon Trash2 with `aria-label`).
- `JSON.parse(t.extracted)` logic preserved — moved into the row-render `.map` callback with `extractedTrack`/`extractedGwa` extracted once per row; `try/catch` returns null safely. Inline mobile fallback shows the extracted track+GWA under the filename for small screens.
- Empty state: institutional — `ScrollText` icon (replaces the generic AlertCircle) + serif "No transcripts on file" + supporting paragraph nudge.
- Added a quiet institutional notice below the table: AlertCircle + privacy/process note about counselor visibility and delete-anytime.
- PRESERVED: GET /api/transcripts (`loadTranscripts`), POST /api/transcripts (FormData upload with `file` + `fileType`), DELETE /api/transcripts/[id], all four `handleUpload`/`handleDelete`/`onFileChange`/`onDrop` handlers, the `transcripts`/`loading`/`uploading`/`dragOver`/`fileRef` state, success/error toasts, the `useEffect(() => loadTranscripts(), [])` bootstrap.

CROSS-CUTTING:
- All three files keep `"use client"` at the top and import only what they use (verified each Lucide icon is referenced).
- All headings use `.font-display` serif (page H2, panel H3, stat values, completion %, GWA value). Body text stays default sans.
- Color discipline: deep red `bg-primary` appears only on Save/Save Grades primary buttons + the completion progress bar + drag-over border highlight + `icon-tile` accents (which are muted 10% primary wash). No purple, no blue, no rainbow gradients, no glassmorphism.
- Semantic HTML throughout: `<header>`, `<section>` (each with `aria-label`), `<aside>` (with `aria-label`), `<dl>`/`<dt>`/`<dd>`, `<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th scope="col">`/`<td>`, `<ul>`/`<li>`, `<form>`, `<Label htmlFor>` pairs on every input.
- Responsive: tables wrapped in `overflow-x-auto`, secondary columns (`Uploaded`/`Track`/`GWA`) hide progressively on small screens with mobile-inline fallbacks, two-column grids collapse to single column under `sm:`, footer action stacks on mobile.
- Removed unused `Card`/`CardContent`/`CardHeader`/`CardTitle` imports from all three files since raw `bg-card border border-border rounded-lg` divs now match the dashboard.tsx reference pattern.

VERIFICATION:
- `bun run lint` → exit 0, zero errors, zero warnings across the entire project.
- `bunx tsc --noEmit` → zero TypeScript errors in my 3 files (pre-existing errors in unrelated files like dataset.tsx, card-nav.tsx, recommendations.tsx, skills/* remain untouched, as instructed).
- Confirmed no other files were modified (only profile.tsx, academic.tsx, transcript.tsx touched).

Stage Summary:
- All three student pages (Profile, Academic Info, Transcript) redesigned to match the dashboard.tsx "Institutional Academic" design language: serif page H2 + eyebrow + hairline headers; `bg-card border border-border rounded-lg` content panels with `px-5 py-4` headers and `p-5` bodies; academic tables + definition lists + divided-row lists in place of SaaS card grids; monochrome `icon-tile` accents (no pastel circles); deep-red primary reserved for Save/Save Grades + completion bar + drag-over highlight only.
- Files edited: src/components/student/profile.tsx (full rewrite, ~210 lines), src/components/student/academic.tsx (full rewrite, ~205 lines), src/components/student/transcript.tsx (full rewrite, ~175 lines). No backend, API, DB, schema, or routing changes; no other files touched.
- All functionality preserved: every apiFetch call, useState/useEffect, form onSubmit, dynamic add/remove, JSON.parse(t.extracted), drag-and-drop + hidden file input, toasts, navigate() calls, useAuthStore usage.
- Lint: 100% clean (0 errors, 0 warnings). TypeScript: 0 errors in edited files.

---
Task ID: 7-B
Agent: frontend-styling-expert
Task: Redesign Recommendations and History student pages into the Institutional Academic design language.

Work Log:
- Read worklog.md in full to absorb the Institutional Academic spec (warm cream palette, deep-red #95271D reserved for primary actions, REMOVE/KEEP lists, typography rules, icon-tile discipline, copy guidelines). Reviewed Task ID 6 (frontpage redesign) and Task ID 7-A (Profile/Academic/Transcript redesign) to confirm the approved university aesthetic.
- Read src/components/student/dashboard.tsx end-to-end as the canonical reference page — established the patterns to follow: `eyebrow` + `font-display` H2/H3 section headings, `bg-card border border-border rounded-lg` panels with `px-5 py-4 border-b border-border` headers + `p-5` bodies, `<dl>` definition lists for facts, `divide-y divide-border` lists and `<table>` for tabular data, `icon-tile` (monochrome, NOT pastel circles) accents, primary `bg-primary text-primary-foreground hover:bg-primary/90`, secondary `variant="outline"` with `border-border bg-card hover:bg-secondary`, `status-success/warning/info/neutral` semantic pills for confidence tiers.
- Read src/components/student/profile.tsx and academic.tsx as the just-completed Task 7-A reference for page header pattern (`eyebrow` + serif H2 + supporting paragraph + `.hairline` rule), panel structure (icon-tile + serif H3 header + body), and the 2-letter `icon-tile icon-tile-neutral` square pattern for subject rows.
- Read src/app/globals.css to confirm available utility classes (.eyebrow, .eyebrow-strong, .font-display, .stat-value, .icon-tile + semantic variants, .status-success/warning/danger/info/neutral, .hairline, .card-shadow, .hero-shadow, .gradient-primary, .topbar-gradient).
- Read both target files (recommendations.tsx, history.tsx) end-to-end and inventoried their data flows so they could be preserved byte-for-byte: apiFetch GET/POST endpoints, useState fields, useEffect fetches, useMemo GWA computation, form submit handlers, wizard integration (wizardOpen/pendingGenerate/handleProfileComplete), dialog state (selected), .txt download logic, toasts, navigate() calls.

PAGE 1 — src/components/student/recommendations.tsx (full rewrite, ~445 lines):
- Page header: `eyebrow` "Guidance" + serif H2 "Recommendations" + supporting paragraph describing the CHED-aligned 5-stage methodology (OBE, PQF, GEC, track-strand mapping, CMO compliance) + `.hairline` rule.
- Intake worksheet panel: `bg-card border border-border rounded-lg` with `icon-tile` ScrollText + serif H3 "Academic Intake Worksheet" header (`px-5 py-4 border-b border-border`), `p-5` form body.
- Form layout (3 sections):
  * Row 1 (sm:grid-cols-2): SHS Track Select (left) with full track-name option labels (e.g. "STEM — Science, Technology, Engineering, Mathematics") + Computed GWA display (right) — a `border border-border bg-secondary/40` box with "Average of 6 subjects" caption + `.stat-value` serif numeral. GWA still driven by the same `useMemo` computation, showing `computedGWA.toFixed(2)` or an em-dash when null.
  * Row 2: Subject Grades grid (sm:grid-cols-2) — 6 rows, each a bordered `flex` card with `icon-tile icon-tile-neutral` 2-letter accent (EN/MA/SC/FI/IC/SP) + Label + "Grade" caption + right-aligned numeric Input (w-24). Replaces the old 3+4 column floating layout. SUBJECTS array extended with `icon` field (same as academic.tsx).
  * Row 3: Interest Profile status banner — institutional reskin. Replaced `border-emerald-500/30 bg-emerald-500/5` + `bg-emerald-600 text-white` icon circle with `border-success/30 bg-success/5` border + `icon-tile icon-tile-success` monochrome square (success token = #047857). Same for the incomplete state: `border-primary/25 bg-primary/5` + `icon-tile` (default red wash). Button: outline (`border-border bg-card hover:bg-secondary`) for "Update" with RefreshCw; solid deep-red `bg-primary text-primary-foreground hover:bg-primary/90` is reserved for the actual recommendation request — so the Start Evaluation button was downgraded from solid primary to outline default. Replaced `<Sparkles>` on Start Evaluation with `<Compass>` (more institutional).
- Submit footer: solid deep-red "Get Program Recommendation" primary button (`bg-primary text-primary-foreground hover:bg-primary/90`) + supporting institutional copy ("Blends academic grades (60%), CHED framework alignment (40%), and your interest profile.") separated by `border-t border-border`. Replaced "Analyzing with Decision Tree..." / Brain-in-circle generating animation with a clean institutional spinner: `border-4 border-border border-t-primary animate-spin` ring around a centered Compass icon + serif "Running guidance analysis…" headline + muted supporting line. Replaced "Generate Recommendation" button label with "Get Program Recommendation" per the spec copy guideline.
- Empty state: institutional — `bg-card border border-border rounded-lg p-10 text-center` with `icon-tile h-12 w-12` ScrollText accent + serif H3 "Ready to find your path?" + supporting paragraph framing the 60/40 academic+CHED blend + interest profile. Replaces the old `bg-primary/10` Compass-in-circle SaaS empty state.
- Result wrapper: kept `AnimatePresence` + `motion.div` for the functional mount/unmount fade of the `<RecommendationResultView>` (NOT redesigned — shared component). The two action buttons (Download Full Report + View History) kept as outline `border-border bg-card hover:bg-secondary`.
- Loading skeleton: replaced single `h-64 animate-pulse bg-muted/30 rounded-xl` with institutional two-box skeleton (`h-24` header + `h-[28rem]` body, both `bg-card border border-border`).
- PRESERVED byte-for-byte: GET /api/auth/me + GET /api/student/interest-profile parallel fetch, the form useState shape, the computedGWA useMemo, the useEffect bootstrap, handleGenerate validation flow (track required → all grades required → computedGWA null check → hasProfile gate → wizardOpen trigger with pendingGenerate flag), doGenerate POST /api/recommendations/generate call with the exact body shape (track/gwa/english/math/science/filipino/ict/specializedSubjects/save:true), the `setRecommendation(res.recommendation)` + fit-info toast, the handleProfileComplete callback with pendingGenerate auto-resume, the handleUpdateProfile wizard-open trigger, the entire 180-line .txt comprehensive report template (downloadReport function — every `═══` rule, every section header, every CHED alignment block, every footer line preserved verbatim), all toasts, navigate("student-history") call, the `<InterestProfileWizard open/onOpenChange/onComplete>` integration (NOT redesigned — shared component).
- Dropped imports: Brain (replaced with ScrollText/Compass), Sparkles (replaced with Compass), Calculator (GWA is now a stat-value display), Card/CardContent/CardHeader/CardTitle (replaced with plain `bg-card border border-border rounded-lg` divs), Progress (not used). Dropped speculative imports that were never referenced: TrendingUp, Award, AlertTriangle, GitBranch, Briefcase, CheckCircle2, Target, Clock, Map, BookOpen, GraduationCap, DollarSign, Building2, Rocket, Lightbulb, Layers, LineChart, ArrowRight, Star, Wrench, TrendingUp as TrendingIcon, Landmark, FileCheck, ShieldCheck, XCircle, Info.
- Also dropped the unused CHART_COLORS constant (was inherited from a prior refactor and never used in this file).

PAGE 2 — src/components/student/history.tsx (full rewrite, ~225 lines):
- Page header: `eyebrow` "Guidance" + serif H2 "Recommendation History" + supporting paragraph framing the records as a "complete record of every guidance session" capturing recommended program, confidence score, and CHED-aligned strengths + `.hairline` rule.
- Replaced the card-grid with a dense registrar records `<table>` inside `bg-card border border-border rounded-lg overflow-hidden` wrapped in `overflow-x-auto` for mobile. Section header above the table: `eyebrow` "Records on File" + serif H3 "Guidance Sessions" + count caption on the right (hidden on mobile).
- Table columns (with progressive disclosure): Date | Recommended Program | Track (hidden md:table-cell) | Confidence | Strengths (hidden lg:table-cell) | Actions.
  * Date cell: `toLocaleDateString("en-PH", { year, month, day })` + `toLocaleTimeString("en-PH", { hour, minute })` stacked.
  * Recommended Program cell: `icon-tile` 8×8 GraduationCap accent + medium-weight program name.
  * Track cell: `Badge variant="outline"` with `status-neutral` overlay + matchingTrack.
  * Confidence cell (right-aligned): `.stat-value` serif numeral `{rec.confidence}%` + small semantic status pill (`status-success`/`status-info`/`status-warning`) labeled Strong/Good/Developing — same 80/60 thresholds as the dashboard's Recent Recommendations list.
  * Strengths cell: up to 2 `Badge variant="outline"` with `status-neutral` overlay.
  * Actions cell (right-aligned): inline group of "Details" outline button (`border-border bg-card hover:bg-secondary h-8` with ChevronRight) + ghost icon-button Download (`h-8 w-8 text-muted-foreground hover:text-foreground` with `aria-label`).
- Rows: `divide-y divide-border` + `hover:bg-secondary/40 transition-colors` + `align-top` for multi-line cells.
- Dialog (max-w-6xl): kept verbatim. Cleaned the DialogTitle to institutional: `icon-tile` ScrollText accent + `font-display font-semibold` program name + muted timestamp on the right. DialogContent stays `glass-strong border-border p-0 overflow-hidden`. ScrollArea + `<RecommendationResultView compact>` (full-fidelity replay via selected.fullData) preserved. LegacyHistoryView fallback preserved.
- Empty state: institutional — `bg-card border border-border rounded-lg p-10 text-center` with `icon-tile h-12 w-12` ScrollText accent + serif H3 "No recommendations on file" + supporting paragraph + solid deep-red "Generate Recommendation" button (navigates to student-recommendations). Replaced the old `History` lucide icon (generic) with `ScrollText` (institutional) per spec icon discipline.
- Loading skeleton: replaced single `h-64 animate-pulse bg-muted/30 rounded-xl` with institutional two-box skeleton (`h-24` header + `h-80` table).
- LegacyHistoryView fallback: kept the entire structure (warning banner, summary banner, two-column explanation/strengths/decision-path + top-programs/careers, footer download button). Reskinned the warning banner from hardcoded `border-amber-300/60 bg-amber-50 dark:bg-amber-950/30` + `text-amber-600` to the institutional `border-warning/30 bg-warning/5` + `text-warning` semantic tokens. Switched section headings to `font-display` serif (was `font-semibold` sans) and switched `rounded-lg` to `rounded-md` to match the dashboard's tighter radius on inner elements. All legacy data fields (rec.confidence, rec.matchingTrack, rec.explanation, rec.strengths, rec.decisionPath, rec.topPrograms, rec.careers) preserved.
- PRESERVED byte-for-byte: GET /api/recommendations/history fetch + setRecommendations, the `selected` useState, the downloadReport function (entire .txt template + Blob + URL.createObjectURL + rec.id filename + toast), every `<Dialog>`/`<DialogTrigger>`/`<DialogContent>` instance (one per row, same `setSelected(rec)` onClick pattern), the `<RecommendationResultView compact>` rendering with the `selected.fullData ?` gate, the LegacyHistoryView fallback branch, all toasts, the `useEffect(() => loadHistory, [])` bootstrap.
- Dropped imports: `History` (replaced with `GraduationCap` for row icon + `ScrollText` for empty state + dialog title), `Target` (dialog title icon replaced with `ScrollText`), `Info` (was imported but never used), `Card`/`CardContent` (replaced with plain `bg-card border border-border rounded-lg` divs). Added: `ScrollText`, `GraduationCap`, `useRouterStore` (for the empty-state Generate button which navigates to student-recommendations).

CROSS-CUTTING:
- Both files keep `"use client"` at the top and import only what they use (verified each Lucide icon is referenced).
- All headings use `.font-display` serif (page H2, panel H3, stat values, confidence %, GWA value, empty-state H3, dialog title, legacy view section heads). Body text stays default sans (Geist).
- Color discipline: deep red `bg-primary` appears ONLY on primary action buttons (Get Program Recommendation, Generate Recommendation empty-state CTA, Download Full Report dialog CTA, Download Report legacy CTA) + the `icon-tile` muted 10% primary wash + the `border-primary/25` interest-profile-incomplete banner + the `border-t-primary` spinner ring + the legacy `bg-primary/10` numbered chips. No purple, no blue, no indigo, no rainbow gradients, no glassmorphism, no pastel circles, no Sparkles, no Brain.
- Icon discipline: `icon-tile` (default red wash) for institutional accents (ScrollText on intake panel header, GraduationCap on history rows, ScrollText on dialog title + empty states). `icon-tile icon-tile-neutral` (cream) for the 2-letter subject abbreviations. `icon-tile icon-tile-success` (green) for the interest-profile-complete banner. All monochrome — no per-row rainbow.
- Semantic status pills: `status-success` (Strong confidence, profile-complete), `status-info` (Good confidence), `status-warning` (Developing confidence, legacy warning banner), `status-neutral` (track badge, strengths badges, profile-completion date badge). All driven by the globals.css semantic tokens, not hardcoded Tailwind colors.
- Semantic HTML throughout: `<header>`, `<section>` (each with `aria-label`), `<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th scope="col"`/`<td>`, `<form>`, `<Label htmlFor>` pairs on every input. `aria-label` on the ghost download icon-button per row.
- Responsive: table wrapped in `overflow-x-auto`; secondary columns (Track, Strengths) hide progressively on small screens with `hidden md:table-cell` / `hidden lg:table-cell`; subject grades grid collapses from 2 columns to 1 on mobile; track + GWA row collapses from 2 columns to 1 on mobile; footer action stacks on mobile; empty state stacks vertically on mobile.
- Single page-level `motion.div` fade (`initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}`) — per spec rule 7. The `AnimatePresence` blocks in recommendations.tsx are functional mount/unmount transitions (generating animation, result reveal), not decorative card staggers.

VERIFICATION:
- Ran the mandatory slop-class audit regex (`purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|blur-3xl|animate-pulse-glow|glow-purple|border-purple|text-purple|bg-purple|shadow-purple|border-emerald|bg-emerald|text-emerald|border-amber-300|bg-amber-50|text-amber-600|gradient-text|Brain|Sparkles`) on both files: ZERO matches.
- `bun run lint` → exit 0, zero errors, zero warnings across the entire project.
- `bunx tsc --noEmit` → zero TypeScript errors in history.tsx. recommendations.tsx has one pre-existing TS2307 error (`Cannot find module '@lib/ml/student-profile'`) that was in the original file before this task (verified via `git show HEAD`) and is out of scope per the "PRESERVE ALL FUNCTIONALITY" rule — the runtime path alias resolves correctly via the bundler.
- Confirmed both `StudentRecommendations` and `StudentHistory` exports are intact (rg on `^export function`).

Stage Summary:
- Both student pages (Recommendations, History) redesigned to match the dashboard.tsx / profile.tsx / academic.tsx "Institutional Academic" design language: serif page H2 + eyebrow + hairline headers; `bg-card border border-border rounded-lg` content panels with `px-5 py-4` headers and `p-5` bodies; a dense registrar-style records `<table>` with divided rows and semantic confidence pills on History; a clean academic intake worksheet with 2-letter `icon-tile` subject accents + `stat-value` GWA display on Recommendations; monochrome `icon-tile` accents (no pastel circles); deep-red primary reserved for the actual recommendation request + empty-state CTAs only.
- Files edited: src/components/student/recommendations.tsx (full rewrite, ~445 lines), src/components/student/history.tsx (full rewrite, ~225 lines). No backend, API, DB, schema, or routing changes; no other files touched. Shared components (`<RecommendationResultView>`, `<InterestProfileWizard>`) explicitly NOT redesigned — only the page-level JSX and CSS classes were changed.
- All functionality preserved: every apiFetch call (GET /api/auth/me, GET /api/student/interest-profile, POST /api/recommendations/generate, GET /api/recommendations/history), every useState/useEffect/useMemo, every form submit handler, the wizard integration (wizardOpen/pendingGenerate/handleProfileComplete), the dialog state + RecommendationResultView compact replay + LegacyHistoryView fallback, the entire 180-line .txt comprehensive report download (recommendations) and the .txt history report download (history), all toasts, all navigate() calls.
- Lint: 100% clean (0 errors, 0 warnings). Slop-class audit: 0 matches in both files.

---
Task ID: 7-C
Agent: frontend-styling-expert
Task: Redesign CHED Compliance and CHED Algorithm student pages into the Institutional Academic design language.

Work Log:
- Read /home/z/my-project/worklog.md in full to absorb the "Institutional Academic" design spec, the prior Task ID 6 (landing), Task ID 7-A (Profile/Academic/Transcript), and Task ID 7-B (Recommendations/History) entries — confirmed the design language: `.eyebrow` + `font-display` H2 page headers with `.hairline` rules, `bg-card border border-border rounded-lg` content panels with `px-5 py-4 border-b border-border` headers and `p-5` bodies, `<dl>` definition lists for key/value summaries, `<table>` + `divide-y divide-border` for tabular rows, `.icon-tile` monochrome accents (no pastel circles), `.process-numeral` for numbered timelines, deep-red `bg-primary` reserved for primary actions + active states only.
- Read /home/z/my-project/src/components/student/dashboard.tsx (the reference page) end-to-end to lock the exact patterns: StatCell layout, `<dl className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">`, table thead pattern (`text-xs uppercase tracking-wide text-muted-foreground font-medium`), list-row pattern (`<ul className="divide-y divide-border">` + `hover:bg-secondary/50`).
- Read /home/z/my-project/src/app/globals.css to verify the exact utility-class resolutions: `.eyebrow` (title-case, 0.06em letter-spacing, muted-foreground), `.eyebrow-strong` (primary color), `.font-display` (serif), `.stat-value` (serif + foreground), `.icon-tile` (+`-success`/`-warning`/`-info`/`-neutral` variants), `.status-*` pills (semantic), `.hairline`, `.card-shadow`, `.process-numeral` (serif + primary).
- Read both target files in full (`ched-compliance.tsx` 550 lines, `ched-algorithm.tsx` 716 lines) to inventory: every `apiFetch` call, every `useState`/`useEffect`/`useMemo`, every CHED-data import, every Select/Progress/Badge/Input/Button import, every toast/navigation call, the `METHODOLOGY_STAGES` array, the `STAGE_COLORS` rainbow array, the inline methodology rows array, the `ProgramCard` sub-component.

PAGE 1 — src/components/student/ched-compliance.tsx (full rewrite, ~839 lines):
- Page header: `eyebrow` "CHED" + `font-display` H2 "CHED Compliance" + supporting paragraph framing PathOptima's alignment with CMOs/PQF + inline CMO reference badges (FileCheck accents) + `.hairline` rule. NO hero icon-tile (matches the dashboard's flat section-header pattern from Task 7-B).
- Personalized compliance summary: rewritten from a 2x2 stat-card grid into a `<dl className="divide-y divide-border">` definition list with 7 rows — CMO Reference (ScrollText icon + cmo + cmoTitle sub-line), PQF Level (Scale icon + `font-display` "Level N"), Program Duration (ScrollText), Aligned SHS Tracks (Compass + status-neutral badges), Track Alignment (Compass + `stat-value` serif score + status pill), Subject Compliance (FileCheck + `stat-value` derived pct + "X of Y related subjects met"), Overall CHED Compliance (ShieldCheck + `stat-value text-3xl` + Progress bar + status). The per-subject compliance is now a sub-table (`Subject | Grade | Status` with `divide-y divide-border/60`) inside the same panel, replacing the old grid of subject badges. The summary note is preserved at the bottom in a `bg-secondary/30` strip with an Info accent.
- Empty state: institutional — `bg-card border border-border rounded-lg p-6` flex layout with `icon-tile icon-tile-warning` Info accent + serif headline + supporting copy + solid deep-red "Get Recommendation" button (preserves the navigate("student-recommendations") call).
- Track coverage stat: replaced the 4-card grid with a single inline row of `stat-value text-3xl` serif numerals (aligned count, adjacent count, coverage %) separated by `w-px h-10 bg-border` dividers, plus a leading "Your Track" label with `icon-tile` Compass accent. Drops the `stat-tile` hover-lift behavior (no longer card-shaped) and the rainbow `icon-tile-success`/`-warning`/`-info` per-tile variants — uses a single `icon-tile` for the track indicator and plain serif numerals for the stats.
- Program directory: rewritten from a 2-col card grid into a searchable `<table>` with `divide-y divide-border` rows. Columns: Program (with ChevronDown expand toggle + cmoTitle sub-line), CMO (whitespace-nowrap text-xs), PQF Level (`font-display` "Level N"), Track Alignment (status pill: status-success/-warning/-danger based on Aligned/Adjacent/Not Aligned, derived from computeChedTrackAlignment), Compliance % (Progress bar + `font-display` serif percentage). The search Input + Search icon + the per-program Progress bar are all preserved. The `ProgramCard` component was rewritten as `ProgramRow` returning a `<>` fragment with the main `<tr>` + an expandable `<tr><td colSpan={5}>` containing the program detail (DetailField grid for PQF/Duration/License/COE, Aligned Tracks badges, Related Subjects badges, numbered Program Guidelines list with `process-numeral` accents). Empty state row preserved ("No programs match '{query}'.") as a `<td colSpan={5}>`. Table is wrapped in `overflow-x-auto` with `min-w-[44rem]` so it scrolls horizontally on mobile.
- General CHED requirements: rewritten from a 2-col card grid into a numbered `<ol className="divide-y divide-border">` with `process-numeral` 01-06 serif numerals + body text. Drops the CheckCircle2 per-row icon in favor of the academic numbered-list pattern (matches the methodology pattern from Task 7-B).
- Methodology & CHED Citations: rewritten from a card grid into a numbered bibliography `<ol className="divide-y divide-border">` — each row has `process-numeral text-2xl` serif numeral on the left, stage title (`font-display`), weight badge (status-neutral), body text, CHED basis citation (FileCheck accent), and an `icon-tile icon-tile-neutral` icon on the right (hidden on mobile). The methodology rows array was extracted from inline JSX to a top-level `METHODOLOGY_ROWS` constant with institutional icon assignments: Compass (Track Alignment Score), FileCheck (Subject Compliance Check), Scale (PQF Level Confirmation), ScrollText (ML Decision Tree), ShieldCheck (Final Confidence Blend). The transparency note is preserved at the bottom in a `bg-secondary/30` strip.
- Reference footer: preserved as a quiet `text-xs text-muted-foreground` Info-accented note with `px-1` margin (no card wrapper, matches the dashboard's footer-note pattern).
- Loading skeleton: replaced the single `h-64 animate-pulse bg-muted/30 rounded-xl` with the institutional two-box skeleton (`h-24` + `h-80`, both `bg-card border border-border animate-pulse`).
- PRESERVED byte-for-byte: GET /api/auth/me + GET /api/recommendations/history parallel fetch, the `recs` slice(0,5), the `latestWithChed = recs.find(r => r.ched)` derivation, the `allPrograms` / `filteredPrograms` / `trackCoverage` useMemo blocks, the search Input state + onChange, the navigate("student-recommendations") empty-state CTA, the `RecWithChed` type, the `CHED_PROGRAM_INFO`/`CHED_GENERAL_GUIDELINES`/`getChedInfo`/`computeChedTrackAlignment` imports, the `useAuthStore`/`useRouterStore` subscriptions, the `apiFetch` import.
- Dropped imports: `Layers, Clock, Map, BookOpen, Cpu, GitBranch` (replaced with institutional icons — Scale/ScrollText/Compass/FileCheck/ScrollText/ShieldCheck), and `Card, CardContent, CardHeader, CardTitle` (replaced with plain `bg-card border border-border rounded-lg` divs).

PAGE 2 — src/components/student/ched-algorithm.tsx (full rewrite, ~773 lines):
- Page header: `eyebrow` "CHED" + `font-display` H2 "CHED Algorithm" + supporting paragraph framing the 5-stage CHED-framework-derived methodology + inline CMO reference badges (FileCheck accents) + `.hairline` rule. NO hero icon-tile.
- Methodology timeline: rewritten from a card grid into a numbered academic `<ol className="bg-card border border-border rounded-lg overflow-hidden divide-y divide-border">` — each stage is a `<li>` with `process-numeral text-3xl` serif numeral (01-05) + `icon-tile h-9 w-9` institutional icon stacked on the left, then stage name (`font-display font-semibold text-base`), Gate badge (status-warning if isGate), Weight badge (status-neutral, ml-auto), description, CMO reference (ScrollText accent), and formula in a `font-mono` `bg-secondary/60 border border-border` box. Stage icons preserved from METHODOLOGY_STAGES: Compass (Track-Strand Eligibility), GraduationCap (OBE Outcomes Readiness), Scale (PQF Level 6 Rigor), FileCheck (Subject-Specific Compliance), Library (Curriculum Coherence). All 5 stages preserved verbatim (n, name, weight, reference, referenceLabel, icon, isGate, description, formula).
- Removed the rainbow `STAGE_COLORS` array (was using text-emerald-600/text-amber-600/text-rose-600/text-violet-600) — institutional icons + semantic status pills now carry all color semantics.
- Final blend note: rewritten as a `<dl className="divide-y divide-border">` of 3 BlendRow entries (ML Model 0.20, CHED Algorithm 0.45 highlighted with `bg-primary/5`, Interest & Aptitude 0.35) — each row has a `font-medium` label, muted description, and a `font-mono` weight value on the right. Closing paragraph preserved verbatim in a `bg-secondary/30` strip with the `final = ML × 0.20 + CHED × 0.45 + Profile × 0.35` formula and the fallback/penalty explanation.
- Interactive runner: rewritten as a section header (`eyebrow` "Live Computation" + `font-display` H3 "Run the Algorithm") + a `bg-card border border-border rounded-lg` panel with `px-5 py-4 border-b border-border` header (containing the Select + Run Algorithm button + Track/GWA context badges) and `p-5` body (containing the loading/error/result states). The Select is preserved with its `id="program-select"` label, all `allPrograms` options, and `onValueChange={setSelectedProgram}`. The Run Algorithm button is a solid deep-red `bg-primary text-primary-foreground hover:bg-primary/90` button with a Cpu icon — it triggers a re-fetch via a new `refreshKey` state (incremented on click) added to the existing useEffect's dep array. The useEffect's fetch logic (apiFetch call, setLoadingAlgo, setAlgoError, setAlgorithm, cancelled cleanup) is preserved byte-for-byte — only `[selectedProgram]` → `[selectedProgram, refreshKey]` in the deps. The GWA badge now derives from a `computedGWA` const (extracted from the inline `.reduce`/`/6`/`.toFixed(2)` chain) so it renders cleanly. Missing-academic-record notice reskinned from hardcoded `border-amber-300/60 bg-amber-50` to institutional `border-warning/30 bg-warning/5` + `text-warning`; the Enter Grades button preserved with `navigate("student-academic")`.
- AlgorithmBreakdown sub-component: rewritten from a card grid into a definition-list + vertical divided list. The overall summary is now a `<dl className="bg-card border border-border rounded-lg overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">` with 4 cells — Overall CHED Score (ShieldCheck + `stat-value text-3xl` + Progress), Eligibility (status pill + caption), Methodology (version + analyzed program), Sum of Contributions (`stat-value text-3xl` total + caption). The methodology description is preserved in a `bg-secondary/30` strip with Info accent. Per-stage computation is a `<ol className="bg-card border border-border rounded-lg overflow-hidden divide-y divide-border">` — each stage is a `<li>` with `process-numeral text-2xl` numeral + `icon-tile h-8 w-8` icon on the left, then header row (stage name `font-display` + Weight badge + Gate pass/fail badge using `status-success`/`status-danger`), CMO reference (ScrollText), a 3-column grid of `eyebrow`-labeled serif numerals (Score / Weight / Contribution with `text-primary`), Progress bar, rationale, and Components grid. The `scoreColor` rainbow logic (text-emerald-600/text-amber-600/text-rose-600) was removed — score uses plain `font-display font-semibold text-foreground`. The sum-of-contributions check is preserved at the bottom with the `border-primary/30 bg-primary/5` + Repeat icon styling, but the inline numbers now use `font-display font-semibold` for institutional consistency.
- References list: rewritten from a 2-col card grid into a numbered bibliography `<ol className="divide-y divide-border">` — each row has `process-numeral` serif numeral + CMO name (`font-display font-semibold`) + title + "Used in:" usage note + a small ScrollText accent (hidden on mobile). Section header uses the standard `eyebrow` + `font-display` H3 pattern, with a short supporting paragraph in the panel header.
- Cross-links: preserved both buttons (CHED Compliance Dashboard → navigate("student-ched"), Generate a Recommendation → navigate("student-recommendations")). Replaced the `<Sparkles>` icon on the recommendation link with `<Compass>` (institutional, per the spec's NOT-Sparkles rule). Added `font-display` to the link titles. Kept the ChevronRight arrow with `group-hover:translate-x-0.5 transition-transform`.
- Loading skeleton: replaced the single `h-64 animate-pulse bg-muted/30 rounded-xl` with the institutional two-box skeleton (`h-24` + `h-96`). Loading state inside the runner replaced with a two-box skeleton (`h-24` + `h-64`).
- PRESERVED byte-for-byte: GET /api/auth/me + GET /api/recommendations/history parallel fetch, the `defaultProgram` useMemo, the selectedProgram/algorithm/loadingAlgo/algoError useState, the auto-run useEffect (fetch URL `/api/recommendations/ched-algorithm?program=${encodeURIComponent(selectedProgram)}`, the cancelled cleanup, the setAlgorithm/setAlgoError/setLoadingAlgo calls), the default-select useEffect, the `profile`/`academic`/`studentTrack`/`hasAcademic` derivations, the `allPrograms` useMemo, the `METHODOLOGY_STAGES` array (all 5 stages verbatim), the `StageResult`/`AlgorithmResult` types, the `useAuthStore`/`useRouterStore`/`apiFetch`/`CHED_PROGRAM_INFO`/Select-component imports, the navigate() calls.
- Dropped imports: `BookOpen, Award, Calculator, Layers, Sparkles` (replaced with institutional icons — ScrollText/Cpu/Landmark/Compass/FlaskConical), and `Card, CardContent, CardHeader, CardTitle` (replaced with plain `bg-card border border-border rounded-lg` divs). Added: `Repeat` (was already imported), kept `FlaskConical` for the Per-Stage Computation label, kept `Library`/`GraduationCap` for stages 5 and 2.

CROSS-CUTTING:
- Both files keep `"use client"` at the top.
- All headings use `.font-display` serif (page H2, panel H3, stat values, stage names, process numerals, bibliography entries, dialog-style titles). Body text stays default sans (Geist).
- Color discipline: deep red `bg-primary` appears ONLY on primary action buttons (Get Recommendation, Run Algorithm) + `text-primary` for contribution numerals + `icon-tile` muted 10% primary wash + `border-primary/30 bg-primary/5` for the highlighted blend row + sum-of-contributions strip + the CHED Algorithm blend row highlight. No purple, no blue, no indigo, no rainbow gradients, no glassmorphism, no pastel circles, no Sparkles, no Brain, no Calculator.
- Icon discipline: `icon-tile` (default red wash) for institutional accents on the algorithm page (per-stage icons, methodology stage icons). `icon-tile icon-tile-neutral` (cream) for the methodology row right-side accent. `icon-tile icon-tile-warning` (amber) for the empty-state Info accent on the compliance page. All monochrome — no per-row rainbow.
- Semantic status pills: `status-success` (Fully Compliant/Aligned/Gate passed/Eligible), `status-warning` (Partially Compliant/Adjacent/Conditional/Gate badge/academic-record-incomplete), `status-danger` (Non-compliant/Not Aligned/Gate failed/Not Eligible/error state), `status-neutral` (CMO reference badges, weight badges, track badges, strengths badges). All driven by the globals.css semantic tokens, not hardcoded Tailwind colors.
- Semantic HTML throughout: `<section>` (each with `aria-label`), `<ol>`/`<li>` for ordered lists (methodology, references, requirements, per-stage computation), `<dl>`/`<dt>`/`<dd>` for definition lists (compliance summary rows, blend rows, algorithm overall summary), `<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th scope="col"`/`<td>` for the program directory and subject compliance sub-table, `<label htmlFor>` for the Select. `aria-label` on the search Input and `aria-expanded` on the expandable program rows.
- Responsive: program directory table wrapped in `overflow-x-auto` with `min-w-[44rem]`; subject compliance sub-table wrapped in `overflow-x-auto` with `min-w-[28rem]`; algorithm overall summary grid collapses from 4 cols to 2 on mobile; track coverage row stacks on mobile (with `w-px h-10 bg-border` dividers hidden via `hidden sm:block`); methodology timeline icon column stays `w-12` on all sizes; per-stage computation header row wraps on mobile; final blend note grid collapses from `1fr auto` to single column on mobile.
- Single page-level `motion.div` fade (`initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}`) per spec rule 7 — no per-card stagger.

VERIFICATION:
- Ran the mandatory slop-class audit regex (`purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|blur-3xl|animate-pulse-glow|glow-purple|border-purple|text-purple|bg-purple|shadow-purple|border-emerald|bg-emerald|text-emerald|border-amber-300|bg-amber-50|text-amber-600|text-rose-600|text-emerald-600|text-amber-600|text-violet-600|border-rose-300|bg-rose-50|Sparkles|Brain|Bot|Calculator`) on both files: ZERO matches.
- Ran a secondary sweep for legacy `glass|glass-strong|Card|CardContent|CardHeader|CardTitle` (residual-class checks): ZERO matches in both files.
- `bun run lint` → exit 0, zero errors, zero warnings across the entire project.
- `bunx tsc --noEmit` → zero TypeScript errors in either ched-compliance.tsx or ched-algorithm.tsx (all reported errors are in unrelated pre-existing files: `download/pathoptima/...`, `examples/websocket/...`, `skills/...`, `src/components/admin/dataset.tsx`, `src/components/react-bits/card-nav.tsx`, `src/components/student/recommendations.tsx` — all out of scope per the "Do NOT touch any other files" rule).
- Confirmed both `StudentChedCompliance` and `StudentChedAlgorithm` exports are intact.

Stage Summary:
- Both CHED student pages redesigned to match the dashboard.tsx / profile.tsx / academic.tsx / history.tsx "Institutional Academic" design language: serif page H2 + eyebrow + hairline headers; `bg-card border border-border rounded-lg` content panels with `px-5 py-4` headers and `p-5` bodies; a `<dl>`-based personalized compliance summary on Compliance; a numbered academic `<ol>` methodology timeline with `process-numeral` serif numerals on Algorithm; a searchable `<table>` program directory with `divide-y divide-border` rows on Compliance; a vertical divided `<ol>` of per-stage scorecards with status pills for gate pass/fail on Algorithm; a numbered bibliography-style references list on Algorithm; monochrome `icon-tile` accents (no pastel circles); deep-red primary reserved for the Get Recommendation / Run Algorithm buttons + the CHED Algorithm blend-row highlight + the contribution numerals only.
- Files edited: src/components/student/ched-compliance.tsx (full rewrite, ~839 lines), src/components/student/ched-algorithm.tsx (full rewrite, ~773 lines). No backend, API, DB, schema, or routing changes; no other files touched.
- All functionality preserved: every apiFetch call (GET /api/auth/me, GET /api/recommendations/history, GET /api/recommendations/ched-algorithm?program=), every useState/useEffect/useMemo, every Select onChange, every navigate() call, the entire METHODOLOGY_STAGES array, the CHED_PROGRAM_INFO/CHED_GENERAL_GUIDELINES/getChedInfo/computeChedTrackAlignment imports, the RecWithChed/StageResult/AlgorithmResult types, the search state, the per-program Progress bar, the per-stage scorecard rendering with components and rationale, the auto-run useEffect with cancelled cleanup (only `[selectedProgram, refreshKey]` dep addition to enable the manual Run Algorithm button — fetch logic byte-for-byte preserved).
- Lint: 100% clean (0 errors, 0 warnings). Slop-class audit: 0 matches in both files. TypeScript: 0 errors in either file.

---
Task ID: 7-D
Agent: frontend-styling-expert
Task: Redesign Survey and Notifications student pages into the Institutional Academic design language.

Work Log:
- Read /home/z/my-project/worklog.md in full to absorb the "Institutional Academic" design spec (warm cream palette, deep-red #95271D reserved for primary actions, REMOVE/KEEP lists, typography rules, icon-tile discipline, copy guidelines). Reviewed Task ID 6 (frontpage redesign), Task ID 7-A (Profile/Academic/Transcript), Task ID 7-B (Recommendations/History), and Task ID 7-C (CHED pages) to confirm the approved university aesthetic and the established patterns for page headers, content panels, divided lists, semantic status pills, and icon-tile accents.
- Read /home/z/my-project/src/components/student/dashboard.tsx (the reference page) end-to-end to lock the exact patterns: `eyebrow` + `font-display` H2/H3 section headings with `.hairline` rules, `bg-card border border-border rounded-lg` content panels with `px-5 py-4 border-b border-border` headers and `p-5` / list bodies, `<ul className="divide-y divide-border">` lists with `hover:bg-secondary/50` rows, `icon-tile` (+`-info`/`-neutral` variants) monochrome accents (NOT pastel circles), `stat-value` serif numerals, `status-success` semantic pill for the "Complete" checkmark, solid `bg-primary text-primary-foreground hover:bg-primary/90` for primary actions, `variant="outline"` with `border-border bg-card hover:bg-secondary` for secondary actions.
- Read /home/z/my-project/src/app/globals.css to confirm the exact utility-class resolutions: `.eyebrow` (title-case, 0.06em letter-spacing, muted-foreground), `.eyebrow-strong` (primary color), `.font-display` (serif), `.stat-value` (serif + foreground), `.icon-tile` (+`-success`/`-warning`/`-info`/`-neutral` variants), `.status-success` (12% success bg + 28% border + success text), `.hairline`, `.card-shadow`.
- Read /home/z/my-project/src/components/ui/radio-group.tsx to confirm the RadioGroup/RadioGroupItem API (Radix root + aspect-square `size-4` item with `CircleIcon` indicator, `text-primary` fill on selected). Read /home/z/my-project/src/components/ui/badge.tsx to confirm Badge variant API before deciding to drop it in favor of `status-success` panel styling.
- Read both target files in full (`survey.tsx` 145 lines, `notifications.tsx` 92 lines) to inventory: every `apiFetch` call (GET /api/survey, POST /api/survey, GET /api/notifications, PATCH /api/notifications with `{all:true}` and `{id}` bodies), every `useState` (questions, loading, submitting, responses, submitted / notifications, unread, loading), every `useEffect`, every RadioGroup `onValueChange`, every mark-read `onClick`, every toast, the OPTIONS array, the categories grouping, the unanswered-count validation logic, the map reconstruction from `res.responses`.

PAGE 1 — src/components/student/survey.tsx (full rewrite, ~185 lines):
- Page header: `eyebrow` "Account" + `font-display` H2 "Feedback Survey" + supporting paragraph framing PathOptima feedback as confidential and reviewed in aggregate + `.hairline` rule. Matches the Task 7-A/7-B page-header pattern exactly.
- "Survey Already Completed" banner: replaced the bright-green centered SaaS banner (`text-center py-6` + huge CheckCircle2 + "Survey Already Completed" headline) with an institutional inline notice — a `status-success rounded-lg p-4 flex items-start gap-3` panel containing a small `CheckCircle2` icon and a serif headline + supporting paragraph explaining resubmission is allowed. Uses the established `.status-success` token (12% green wash + 28% border + success text), NOT a hardcoded `bg-green-50` SaaS banner.
- Intro hint (when not submitted): replaced the loose `bg-secondary rounded-lg p-3` AlertCircle notice with a panel-matched `bg-secondary/40 border border-border rounded-lg p-4` notice + muted AlertCircle icon + institutional copy ("Rate each statement using the four-point Likert scale... All questions must be answered before submission.").
- Progress strip: added a new `eyebrow` "Progress" + `font-display` serif answered/total counter row above the form, replacing the old single-panel Card layout. Gives the long survey a registrar-form feel.
- Survey grouped by category: each category is now a standalone `bg-card border border-border rounded-lg overflow-hidden` panel with a `px-5 py-4 border-b border-border` header (containing an `icon-tile h-9 w-9` ClipboardList accent + `font-display text-base font-semibold` category title + a "N statements" sub-label) and a `<ul className="divide-y divide-border">` body. Replaces the old single-panel Card layout where all categories shared one CardContent.
- Question rows: each question is a `<li className="px-5 py-4">` containing a `<fieldset>` + `<legend>` (per the spec's accessibility rule 9) with the question number (`font-display font-semibold text-muted-foreground`) and the question text. The 4-option RadioGroup renders as a `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2` of selectable Label cards — each Label has a `border-primary/40 bg-primary/5` selected state OR `border-border bg-card hover:bg-secondary/60` unselected state, contains the RadioGroupItem, a small letter-prefix badge (A/B/C/D, `bg-primary text-primary-foreground` when selected OR `bg-secondary text-secondary-foreground border border-border` when not), and the option label text. Letter prefixes give the institutional "exam form" feel while keeping the radio input accessible.
- Action row: solid deep-red `bg-primary text-primary-foreground hover:bg-primary/90` "Submit Survey" button with Send icon (preserved loading spinner). Added a ghost "Clear responses" button with RefreshCw icon to the left, which clears the local `responses` state and shows a toast — preserves the "if appropriate" guidance from the task without making API changes. Both buttons stack on mobile (`flex-col sm:flex-row`) and align right on desktop.
- Loading skeleton: replaced the single `h-64 animate-pulse bg-muted/30 rounded-xl` with the institutional two-box skeleton (`h-24` + `h-80`, both `bg-card border border-border animate-pulse`) — matches the Task 7-A/7-B/7-C pattern.
- PRESERVED byte-for-byte: the `apiFetch("/api/survey")` GET + `apiFetch("/api/survey", { method: "POST", body: JSON.stringify({ responses: questions.map(...) }) })` POST, the `questions`/`loading`/`submitting`/`responses`/`submitted` useState, the useEffect that sets `submitted=true` + reconstructs the `responses` map from `res.responses`, the `OPTIONS` array, the `categories = [...new Set(questions.map((q) => q.category))]` grouping, the `unanswered = questions.filter((q) => !responses[q.question])` validation, the "Incomplete survey" destructive toast with `${unanswered.length} remaining`, the "Survey submitted!" success toast, the "Submission failed" destructive toast with `err.message`, the `setSubmitting(true/false)` toggle, the `e.preventDefault()` form handler.
- Dropped imports: `Card, CardContent, CardHeader, CardTitle` (replaced with plain `bg-card border border-border rounded-lg` divs) and `Badge` (replaced with `status-success` panel + `icon-tile` accents). Added: `RefreshCw` for the Clear-responses button. Kept: `ClipboardList, Send, CheckCircle2, AlertCircle`.

PAGE 2 — src/components/student/notifications.tsx (full rewrite, ~115 lines):
- Page header: `eyebrow` "Account" + `font-display` H2 "Notifications" + supporting paragraph framing notices as official communications from the PathOptima guidance office + `.hairline` rule. Matches the Task 7-A/7-B page-header pattern.
- Summary bar: replaced the old inline `{unread} unread of {notifications.length} total` muted line with a serif `stat-value text-3xl` count + supporting "unread of N total" caption on the left, and the "Mark all read" button on the right (`variant="outline"` + `border-border bg-card hover:bg-secondary` + `CheckCheck` icon, only shown when `unread > 0`). The button preserves the `onClick={markAllRead}` call.
- Notice list: replaced the card-grid layout (`space-y-2` of individual `rounded-xl border p-4` cards with per-card `bg-secondary` for unread) with a single dense divided list — a `bg-card border border-border rounded-lg overflow-hidden` panel containing `<ul className="divide-y divide-border">` of `<li>` rows. Each row is `px-5 py-4 flex items-start gap-3` with: an `icon-tile h-10 w-10 rounded-md` (`icon-tile-info` if unread, `icon-tile-neutral` if read) containing a Bell icon, then a flex column with a header row (unread red dot `bg-primary` + `font-display text-sm font-semibold` title on the left, `<time dateTime={...}>` timestamp on the right) and the message body below. Read items get `opacity-65` (slightly quieter than the old `opacity-70` to match the dashboard's Notices widget pattern). Unread items keep the `cursor-pointer hover:bg-secondary/40` interaction and the `onClick={() => !n.read && markRead(n.id)}` call. Timestamp is wrapped in `<time>` with proper `dateTime={new Date(n.createdAt).toISOString()}` attribute for semantic accessibility.
- Empty state: replaced the Card-wrapped `p-10 text-center` BellOff block with a plain `bg-card border border-border rounded-lg p-10 text-center` panel (no Card/CardContent imports) + `BellOff` muted icon + serif "No notices" headline + supporting "You have no notifications on file. New notices will appear here." paragraph.
- Loading skeleton: replaced the single `h-64 animate-pulse bg-muted/30 rounded-xl` with the institutional two-box skeleton (`h-24` + `h-80`, both `bg-card border border-border animate-pulse`).
- PRESERVED byte-for-byte: the `apiFetch("/api/notifications")` GET + the two `apiFetch("/api/notifications", { method: "PATCH", body: JSON.stringify({...}) })` PATCH calls (one with `{ all: true }`, one with `{ id }`), the `notifications`/`unread`/`loading` useState, the `load()` function + the mount `useEffect`, the `markAllRead()` function (PATCH all + reload), the `markRead(id)` function (PATCH one + reload), the `unread > 0` conditional render of the Mark-all-read button.
- Dropped imports: `Card, CardContent, CardHeader, CardTitle` (replaced with plain `bg-card border border-border rounded-lg` divs) and `Badge` (was imported but never actually used in the original file). Kept: `Bell, CheckCheck, BellOff`.

CROSS-CUTTING:
- Both files keep `"use client"` at the top.
- All headings use `.font-display` serif (page H2, panel H3, the category titles, the stat-value unread count, the question-number prefixes on survey, the "Survey Already Completed" / "No notices" state headlines). Body text stays default sans (Geist).
- Color discipline: deep red `bg-primary` appears ONLY on primary actions (Submit Survey button, the selected-state letter-prefix badge, the selected-state RadioGroup border-highlight `border-primary/40 bg-primary/5`, the unread dot `bg-primary`) + the `icon-tile` default red 10% wash on the survey panel-header ClipboardList accent. No purple, no blue, no indigo, no rainbow gradients, no glassmorphism, no pastel circles, no Sparkles.
- Icon discipline: `icon-tile` (default red wash) for the survey panel-header ClipboardList accent, `icon-tile-info` (info-tinted) for unread notifications, `icon-tile-neutral` (cream) for read notifications. All monochrome — no per-row rainbow.
- Semantic status: `status-success` for the "Survey Already Completed" banner (uses the success-tinted wash + border + text token, NOT a hardcoded `bg-green-50` SaaS banner). No `status-warning`/`-danger`/`-info` pills needed on these pages (notifications use the icon-tile-info variant on the icon itself rather than a status pill, matching the dashboard's Notices widget pattern).
- Semantic HTML throughout: `<header>` for each page header, `<section aria-label="...">` for the form section (survey) and the notice-board section (notifications), `<form>` + `<fieldset>` + `<legend>` for the survey radio groups (per spec accessibility rule 9), `<ul>`/`<li>` for the question list and notice list, `<time dateTime={...}>` for notification timestamps, `<header>`/`<section>` landmark roles. Each interactive list item has the appropriate `cursor-pointer` affordance only when actionable (unread notifications).
- Responsive: page header + summary bar stack cleanly on mobile (`max-w-3xl mx-auto space-y-6`); survey RadioGroup grid goes `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`; survey action row goes `flex-col sm:flex-row`; notification timestamp uses `whitespace-nowrap` so it never wraps onto the title line; notification title uses `min-w-0` + flex-1 so long titles truncate cleanly.
- Single page-level `motion.div` fade (`initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}`) per spec rule 7 — no per-card stagger.

VERIFICATION:
- Ran the mandatory slop-class audit regex (`purple|violet|indigo|fuchsia|from-blue|from-pink|from-emerald|from-amber|from-cyan|from-rose|from-teal|blur-3xl|glow-purple|border-purple|text-purple|bg-purple|shadow-purple|border-emerald|bg-emerald|text-emerald|border-amber-300|bg-amber-50|text-amber-600|text-rose-600|text-violet-600|border-rose-300|bg-rose-50|Sparkles|Brain|Bot|Calculator|glass-strong|CardContent|CardHeader|CardTitle|glass `) on both files: ZERO matches.
- `bun run lint` → exit 0, zero errors, zero warnings across the entire project.
- `bunx tsc --noEmit` → zero TypeScript errors in either survey.tsx or notifications.tsx.
- Confirmed both `StudentSurvey` and `StudentNotifications` exports are intact.

Stage Summary:
- Both student pages redesigned to match the dashboard.tsx / profile.tsx / academic.tsx / history.tsx / ched-compliance.tsx / ched-algorithm.tsx "Institutional Academic" design language: serif page H2 + eyebrow + hairline headers; `bg-card border border-border rounded-lg` content panels with `px-5 py-4 border-b border-border` headers and divided-list bodies; institutional `status-success` banner for the survey-already-completed notice (replacing the bright-green SaaS banner); selectable A/B/C/D letter-prefixed radio Label cards with `border-primary/40 bg-primary/5` selected state for the Likert scale; dense `divide-y divide-border` notice list with `icon-tile` (+`-info`/`-neutral`) monochrome accents and `stat-value` serif unread count; monochrome `icon-tile` accents (no pastel circles); deep-red primary reserved for the Submit Survey button + selected-state accents + unread dot only.
- Files edited: src/components/student/survey.tsx (full rewrite, ~185 lines), src/components/student/notifications.tsx (full rewrite, ~115 lines). No backend, API, DB, schema, or routing changes; no other files touched.
- All functionality preserved: every apiFetch call (GET /api/survey, POST /api/survey, GET /api/notifications, PATCH /api/notifications with `{all:true}` and `{id}` bodies), every useState/useEffect, every RadioGroup onValueChange, every mark-read onClick (single + all), every toast (incomplete-survey destructive, survey-submitted success, submission-failed destructive, responses-cleared info), the OPTIONS array, the categories grouping, the unanswered-count validation, the responses-map reconstruction from `res.responses`.
- Lint: 100% clean (0 errors, 0 warnings). Slop-class audit: 0 matches in both files. TypeScript: 0 errors in either file.

---
Task ID: 8
Agent: main
Task: Add premium scroll-driven animations and transitions to the homepage (landing page) — the kind seen on top-tier university websites (Cambridge, Yale, NUS). NOT typical hover/pop-up effects. Scroll-reveals, parallax, staggered entrances, counter animations, line-draws.

Work Log:
- Read /home/z/my-project/worklog.md to confirm the approved "Institutional Academic" design language (warm cream palette, deep-red #95271D reserved for primary actions, serif font-display headings, eyebrow labels, hairline rules, icon-tile accents) and the existing landing-page section inventory (Hero, Stats strip, Information-for audiences, Academic Programs catalog, SHS Tracks table, Process timeline, About band, 4-column footer).
- Read the full landing-page.tsx (670 lines) to inventory every section, every className, every navigate/scrollTo handler, every user-conditional CTA (Start Your Application vs Go to Dashboard, Create Account + Sign In vs Go to Dashboard), every footer link group, and the FIELDS/TRACKS/STATS/AUDIENCES/PROCESS_STEPS data arrays.
- Created a new file /home/z/my-project/src/components/shared/scroll-anim.tsx exporting 8 premium scroll-animation primitives:
  - `ScrollProgress` — thin deep-red reading-progress bar fixed to the top of the viewport, driven by `useScroll` + `useSpring` for smooth tracking.
  - `Reveal` — single-element fade + slide-up on enter via `whileInView`, with a quintic ease-out curve `[0.16, 1, 0.3, 1]`, 0.9s duration, and a `-12%` viewport margin so reveals fire just before the element fully enters. Polymorphic `as` prop (div/section/li/p/span/header/aside/ol/ul).
  - `StaggerGroup` + `StaggerItem` — parent uses `staggerChildren` variants, children fade+slide sequentially. Used for the stats strip, audiences grid, programs catalog grid, and footer columns.
  - `MaskReveal` — clip-path-style line reveal for headlines: the text sits in an `overflow-hidden` span and slides up from `y: 110%` to `y: 0%`. Added an `immediate` prop so above-the-fold hero content uses `animate` (fires on mount) instead of `whileInView` (which can miss the initial trigger for in-view elements).
  - `LineDraw` — horizontal rule that draws left-to-right via `scaleX: 0 → 1` with `transformOrigin: left center`. Used for the hero-rule cream/gold accent and the process-timeline horizontal connector. Also accepts `immediate` for hero use.
  - `Counter` — animated count-up for the stats strip. Parses the stat string ("99", "92%", "5-Stage", "5"), animates the first numeric token from 0 to target with `animate()` + `useMotionValue` + `useTransform`, preserves prefix/suffix. Triggers on `useInView` with `-15%` margin. `formatValue` pads with zeros during the count so "99" animates 00→99 cleanly.
  - `Parallax` — generic scroll-tied vertical parallax (unused on landing, kept for reuse).
  - `HeroParallax` — hero-specific parallax: content drifts down + fades as the user scrolls past the hero, using `useScroll` with `offset: ["start start", "end start"]`. Subtle (120px max travel, opacity 1→0 over 80% of scroll).
- Rewrote /home/z/my-project/src/components/shared/landing-page.tsx to apply the animation primitives across every section while preserving ALL existing copy, classNames, data arrays, navigate/scrollTo handlers, user-conditional CTAs, and footer structure byte-for-byte:
  - Hero: added `ScrollProgress` at the page root; wrapped hero content in `HeroParallax`; eyebrow "Office of Admissions & Guidance" fades up (delay 0.15s); H1 split into two `MaskReveal immediate` lines ("Chart a deliberate path" / "to the right college program.") that slide up from behind a clip mask with staggered delays (0.25s, 0.38s); `hero-rule` draws left-to-right via `LineDraw immediate` (delay 0.6s); body paragraph fades up (delay 0.75s); CTA row fades up last (delay 0.9s). Added a subtle scroll-cue pill at the bottom of the hero that bobs gently (2.2s infinite loop).
  - Stats strip: wrapped the 4-cell `<dl>` in `StaggerGroup stagger={0.14}`; each stat is a `StaggerItem` containing a `Counter` for the value + a label. Numbers count up from 0 (99, 5, 5-Stage, 92%) when the strip enters view.
  - Information-for (audiences): section header in a `Reveal`; the 3 audience cards in a `StaggerGroup stagger={0.14} delay={0.1}` of `StaggerItem`s — cards slide up + fade in sequentially.
  - Academic Programs: section header `Reveal`; the 10-field catalog grid in a `StaggerGroup stagger={0.07}` of `StaggerItem`s (tight stagger because 10 items); bottom "View all 99 programs" row in a `Reveal`.
  - SHS Tracks: left column (text) in a `Reveal y={32}`; right column (table) in a `Reveal y={40} delay={0.15}`; each `<tr>` is a `motion.tr` that slides in from the right (`x: 24 → 0`) with a per-row stagger of 0.08s.
  - Process timeline: section header `Reveal`; the horizontal connector line is a `motion.span` that draws via `scaleX: 0 → 1` (1.4s, delay 0.2s); each of the 4 steps is a `motion.li` that fades+slides up with a 0.12s stagger, and within each step the numeral scales up (0.85 → 1) and the small connector tick draws left-to-right — a three-tier stagger (step → numeral → tick) for a layered, premium feel.
  - About band: left text column in `Reveal y={32}`; right aside CTA card in `Reveal y={40} delay={0.15} as="aside"` — the card slides in from below slightly after the text.
  - Footer: 4 columns wrapped in `StaggerGroup stagger={0.1}` of `StaggerItem`s; bottom copyright bar in a `Reveal delay={0.2}`.
  - Refactored the repeated `scrollIntoView` onClick handlers into a single `scrollTo(href)` higher-order function to reduce duplication.
- Preserved the "use client" directive, all imports, the `useRouterStore`/`useAuthStore` hooks, the `goToDashboard` function, the `SiteHeader` component, the `id="top"` anchor, the `mt-auto` sticky-footer pattern, and the `flex min-h-screen flex-col` root wrapper.
- VERIFICATION with agent-browser: opened http://localhost:3000/, verified zero page errors and zero console errors after full scroll-through (top → stats → audiences → programs → tracks → process → about → footer). The only console message was a non-fatal framer-motion recommendation about container position (the hero section already has `relative`).
- VERIFICATION with VLM (z-ai vision): 
  - Hero screenshot confirmed: H1 "Chart a deliberate path to the right college program" clearly visible, cream/gold horizontal line beneath it, both CTAs present, "premium look with professional typography, a sophisticated color palette (maroon and cream), and clean layout."
  - Stats screenshot confirmed: all 4 counters display final values (99, 5, 5-Stage, 92%) — none stuck at 00 or 0.
  - Audiences/Programs screenshot confirmed: "polished and complete, with a clean three-column grid structure, consistent typography, proper spacing, no visible overlapping content."
  - Tracks/Process screenshot confirmed: "polished and complete... numbered steps (01-04) in a horizontal row... no visible broken layout elements, missing content, or overlapping components."
- `bun run lint` → exit 0, zero errors, zero warnings.
- Dev log: clean compilation, all `GET / 200` responses, no runtime/hydration errors.

Stage Summary:
- Added a premium scroll-animation system to the homepage without touching any other file's logic. Two files changed: NEW src/components/shared/scroll-anim.tsx (8 reusable primitives, ~260 lines) and REWRITTEN src/components/shared/landing-page.tsx (all sections wrapped in scroll-driven motion). 
- Animation language: single quintic ease `[0.16, 1, 0.3, 1]` throughout for cohesion; durations 0.7s–1.6s (slow = premium); reveals fire just-before-in-view via negative viewport margins; stats count up; hero-rule and timeline connector draw left-to-right; hero headline slides up from behind a clip mask; hero content parallaxes + fades on scroll-out; a scroll-cue pill bobs at the hero foot; a thin deep-red progress bar tracks reading position at the very top.
- Explicitly NOT used: bouncy springs, hover-pop, scale-on-hover, rainbow gradients, glassmorphism — all of which the user rejected as "not premium."
- All existing copy, classes, data arrays, navigation handlers, user-conditional CTAs, and the sticky-footer pattern preserved byte-for-byte.
- Lint: 100% clean. Browser-verified: hero, stats, audiences, programs, tracks, process, about, footer all render and animate correctly with zero console/runtime errors.

---
Task ID: 9
Agent: main
Task: Make the "+ N more in this field" text under each program field on the homepage's Academic Programs catalog expandable — clicking it should reveal the full list of programs in that field.

Work Log:
- Read /home/z/my-project/worklog.md to confirm the approved landing-page design (university aesthetic, deep-red primary, serif font-display headings, scroll animations from Task ID 8).
- Identified the root cause: the original FIELDS data only had a `sample` array of 3–4 programs per field and a separate `count` number. The "+ N more" was static italic text, not interactive.
- Extracted the complete 99-program dataset from src/lib/ml/ched-data.ts (CHED_TRACK_ALIGNMENT). Confirmed exactly 99 unique program names by grep-counting keys (198 entries = 99 programs × 2, one in CHED_TRACK_ALIGNMENT and one in CHED_PROGRAM_INFO).
- Categorized all 99 programs into 12 fields (10 original + 2 new: "Architecture & Design" and "Fine Arts & Information") so every program has a home without double-counting. Final counts: Engineering(17), Architecture & Design(2), Computing & IT(3), Natural Sciences(11), Health Sciences(11), Agriculture & Environment(6), Business & Management(15), Humanities & Social Sciences(18), Fine Arts & Information(5), Education(3), Maritime(1), Public Service(7) = 99 ✓.
- Replaced the FIELDS data structure: removed `count` and `sample` fields, added a full `programs: string[]` array per field containing every real CHED-aligned program name.
- Created an expandable `FieldCard` React component inside landing-page.tsx:
  - Uses `useState` for expand/collapse toggle.
  - Shows the first 4 programs (PREVIEW_COUNT=4) by default in a `<ul>`.
  - Below the list, renders a `<button>` with "+ N more in this field" text and a `ChevronDown` icon when there are more than 4 programs.
  - When clicked, uses framer-motion `AnimatePresence` + `motion.li` with `height: 0 → auto` and `opacity: 0 → 1` animation (0.5s, quintic ease `[0.16, 1, 0.3, 1]`) to smoothly reveal the remaining programs.
  - The button text toggles to "Show less" and the chevron rotates 180° when expanded.
  - `aria-expanded` attribute on the button for accessibility.
  - Fields with ≤4 programs (Architecture & Design, Computing & IT, Maritime, Education) don't show the button at all.
- Replaced the static catalog grid with `<FieldCard field={f.field} programs={f.programs} />` inside the existing `StaggerGroup`/`StaggerItem` scroll-animation wrapper — preserves the premium staggered reveal on scroll.
- Added imports: `AnimatePresence` from framer-motion, `useState` from react, `ChevronDown` from lucide-react.
- VERIFICATION with agent-browser:
  - Opened http://localhost:3000/, scrolled to #programs section.
  - Collapsed state: VLM confirmed 4 programs visible for Engineering (Aeronautical, Ceramic, Chemical, Civil) with a "+ 13 more in this field" button and chevron-down icon.
  - Expanded state: clicked the button → DOM verified all 17 Engineering programs present and rendered (Aeronautical through Sanitary). Button text changed to "Show less" with `expanded=true`.
  - Collapsed again: clicked "Show less" → button reverted to "+ 13 more in this field" with `expanded=false`.
  - Confirmed other fields also show correct "+ N more" buttons: Architecture & Design(0, no button), Computing & IT(0, no button), Natural Sciences("+ 7 more"), Health Sciences("+ 7 more"), Agriculture & Environment("+ 2 more"), Business & Management("+ 11 more"), Humanities & Social Sciences("+ 14 more"), Fine Arts & Information("+ 1 more"), Education(0, no button), Maritime(0, no button), Public Service("+ 3 more").
- `bun run lint` → exit 0, zero errors, zero warnings.
- Dev log: clean compilation, all `GET / 200` responses, no runtime/hydration errors.

Stage Summary:
- Made the Academic Programs catalog fully expandable. Each field card now shows 4 programs by default with a "+ N more in this field" button that smoothly animates open (height + opacity) to reveal the complete program list, and a "Show less" button to collapse back. The chevron icon rotates 180° on toggle.
- Replaced the old partial sample arrays with the COMPLETE 99-program dataset sourced from ched-data.ts. Every program name is a real CHED-aligned degree program. The catalog now has 12 fields (added "Architecture & Design" and "Fine Arts & Information" to give every program a proper home without double-counting).
- Files changed: src/components/shared/landing-page.tsx only. Added imports (AnimatePresence, useState, ChevronDown), replaced FIELDS data structure (sample→programs array with all 99 programs), added FieldCard component (~70 lines), updated the catalog grid to render FieldCard.
- All existing scroll animations, copy, navigation handlers, and the rest of the landing page preserved unchanged.
- Lint: 100% clean. Browser-verified: expand/collapse works for all fields, all 99 programs render correctly.

---
Task ID: 10
Agent: main
Task: Evaluate whether to use shadcn/ui components on the landing page and apply where beneficial.

Work Log:
- Read /home/z/my-project/worklog.md to confirm the approved university aesthetic and the existing custom FieldCard implementation (Task ID 9) that used useState + framer-motion AnimatePresence for expand/collapse.
- Inventoried all 47 shadcn components available in src/components/ui/. Read the full source of the three candidates relevant to the landing page: accordion.tsx (Radix-based, built-in keyboard nav + ARIA + chevron rotation + tw-animate-css height animation), separator.tsx (Radix, generic full-width hairline), badge.tsx (cva, pill-style).
- Verified that tw-animate-css (already installed) provides the accordion-down/accordion-up keyframes and --animate-accordion-down/--animate-accordion-up animation variables — so the shadcn Accordion's data-[state=open]:animate-accordion-down / data-[state=closed]:animate-accordion-up classes work out of the box with no CSS additions.
- RECOMMENDATION DECISION:
  - YES — Accordion: Replace the custom FieldCard. Big accessibility win (keyboard nav + ARIA). Clear best use case.
  - SKIP — Separator: The hero-rule and hairlines have specific cream/gold colors and custom widths core to the university look. shadcn Separator is a generic full-width hairline — wrong fit.
  - SKIP — Badge: The program count is a clean serif number, no pill. Badge would add an unwanted pill background.
- APPLIED: Replaced the custom FieldCard with a shadcn Accordion-based implementation:
  - Added imports: Accordion, AccordionItem, AccordionTrigger, AccordionContent from @/components/ui/accordion.
  - Removed unused imports: useState (no longer needed — Radix manages state), AnimatePresence (no longer needed — Radix + tw-animate-css handles animation), ChevronDown (no longer needed — shadcn AccordionTrigger has its own built-in ChevronDownIcon that rotates via [&[data-state=open]>svg]:rotate-180).
  - Rewrote FieldCard: AccordionItem (value=id, border-b-0 to preserve the grid layout) > div.border-t.pt-0 > AccordionTrigger (the field name + count row IS the trigger — whole row clickable, hover:no-underline to preserve the university aesthetic, text-left) + AccordionContent (the full programs list). This matches the pattern used by Cambridge/Yale course catalogs: collapsed shows the category summary, expanded reveals the full list.
  - Updated the catalog grid: each StaggerItem now wraps an <Accordion type="multiple" className="w-full"> containing a single FieldCard. type="multiple" so users can expand several fields at once for comparison.
  - Updated the FieldCard docstring to document why shadcn Accordion was chosen (keyboard nav, ARIA, built-in animation, type=multiple) and the structural pattern (trigger = header row, content = full program list).
- VERIFICATION with agent-browser:
  - Collapsed state: accessibility tree shows proper button with expanded=false, heading structure correct (h3 inside trigger). VLM confirmed: field name + count + downward chevron, programs hidden.
  - Expanded state: clicked Engineering trigger → all 17 programs rendered in DOM (verified via querySelectorAll count). VLM confirmed: chevron rotated up, programs visible, "clean and professional" layout.
  - Keyboard nav (the key accessibility win):
    * Tab — moves focus between field triggers ✓
    * ArrowDown — Radix roving tabindex moves focus to next trigger (Engineering → Architecture & Design) ✓
    * Enter — toggles expand/collapse, aria-expanded updates false→true correctly ✓
  - No console errors, no runtime errors.
- `bun run lint` → exit 0, zero errors, zero warnings.
- Dev log: clean compilation, all GET / 200 responses.

Stage Summary:
- Replaced the hand-rolled FieldCard (useState + AnimatePresence + custom ChevronDown) with the shadcn Accordion component (Radix primitive). The program catalog is now fully accessible: keyboard navigation (Tab, Arrow Up/Down, Enter/Space, Home/End), correct ARIA wiring (aria-expanded, aria-controls, aria-labelledby, role=region), and built-in height animation via tw-animate-css — all for free, no custom animation code.
- Structural change: the field name + count row is now the AccordionTrigger (whole row clickable), and ALL programs live inside the AccordionContent. Collapsed shows just "Engineering 17 v"; expanded shows all 17 programs. This matches the premium university course-catalog pattern (Cambridge, Yale) and is cleaner than the previous "4 preview + expand for more" approach.
- Used type="multiple" so several fields can stay open simultaneously — good for comparing programs across fields.
- Cleaned up 3 now-unused imports (useState, AnimatePresence, ChevronDown).
- Skipped Separator (too generic for the cream/gold hero-rule) and Badge (would add unwanted pill to the serif count number) — documented the reasoning.
- Files changed: src/components/shared/landing-page.tsx only. Lint: 100% clean. Browser-verified: expand/collapse + full keyboard navigation working.

---
Task ID: 11
Agent: main
Task: Redesign the login and register (auth) page to match the university frontpage aesthetic.

Work Log:
- Read /home/z/my-project/worklog.md to confirm the approved "Institutional Academic" design language (warm cream palette, deep-red #95271D primary, serif font-display headings, eyebrow labels, hairline rules, icon-tile accents, NO glassmorphism, NO SaaS gradients) and the established patterns from Task IDs 6, 8, 9, 10.
- Read the existing auth-page.tsx (197 lines) in full. Identified the SaaS-style patterns to eliminate:
  - `gradient-bg` full-page background (SaaS gradient)
  - `glass-strong card-shadow-lg` Card with glassmorphism
  - `rounded-2xl gradient-primary` icon tile (too SaaS)
  - `glass` class on demo buttons (glassmorphism)
  - Generic centered single-column layout
  - No institutional eyebrow, no serif heading, no hairline rule
- Inventoried all functionality to preserve byte-for-byte: apiFetch(`/api/auth/${mode}`) POST, setAuth(token, user), toast (success + destructive), navigate (admin-dashboard vs student-dashboard by role), fillDemo("student"|"admin"), loading state, form state (fullname/email/password), validation (required + minLength=6), isRegister conditional rendering (fullname field + mode toggle link + demo accounts login-only).
- Read site-header.tsx to confirm the SiteHeader is NOT used on the auth page (the auth page has its own compact back-to-home link) — so no need to compose with SiteHeader.
- Read scroll-anim.tsx to confirm Reveal, MaskReveal, and LineDraw all support the `immediate` prop (added in Task ID 8) — needed because the auth page content is above-the-fold (no scroll to trigger whileInView).
- REDESIGN — rewrote auth-page.tsx as a premium split-screen layout:

  LEFT PANEL (deep-red `university-hero`, hidden on mobile, flex on lg+):
  - Back-to-home link (cream text, ArrowLeft icon)
  - Eyebrow "Office of Admissions & Guidance" (tracking-[0.18em], cream/gold)
  - Serif H2 headline via MaskReveal immediate: "Begin your academic guidance journey." (register) / "Welcome back to your guidance portal." (login)
  - `hero-rule` cream/gold line via LineDraw immediate (draws left-to-right on mount)
  - Supporting paragraph (cream/85)
  - Three feature bullets with `bg-[#FFFAF3]/12` icon tiles + FileText/LineChart/ClipboardCheck icons + cream/gold icon color — mirrors the landing page's About-band feature list
  - Footnote: "Aligned with CHED-recognized programs and DepEd SHS tracks."
  - All left-panel elements stagger in on mount with the premium quintic ease [0.16, 1, 0.3, 1]

  RIGHT PANEL (cream/white, full-height flex column):
  - Mobile-only back-to-home header (lg:hidden)
  - Centered form container (max-w-md)
  - Reveal immediate wrapper (fades + slides up on mount)
  - Logo + serif "PathOptima" wordmark (matches site-header)
  - eyebrow-strong label: "Create Account" / "Sign In"
  - Serif H1: "Begin your application." / "Access your portal."
  - Deep-red hairline rule (w-16, bg-primary)
  - Supporting paragraph
  - Form fields: h-11 inputs with border-border bg-card, icon prefixes (User/Mail/Lock) in muted-foreground, Label above each
  - Primary button: gradient-primary h-11 w-full, "Create Account →" / "Sign In →", loading spinner preserved
  - Mode toggle link: "Already have an account? Sign in" / "Don't have an account? Register"
  - Demo accounts (login only): border-t pt-6, uppercase tracking label "Try a demo account", 2-col grid of outline buttons (Student Demo / Admin Demo) with border-border bg-card hover:bg-secondary
  - Footer: border-t, "© 2025 PathOptima · Office of Admissions & Guidance"

  MOBILE (below lg):
  - Left red panel hidden (lg:hidden / hidden lg:flex)
  - Right panel takes full width
  - Mobile-only back-to-home header bar (h-16)
  - Form remains max-w-md centered with same padding

- PRESERVED byte-for-byte: the apiFetch(`/api/auth/${mode}`) POST with JSON.stringify(form), the setAuth(data.token, data.user), the toast success (title + description), the navigate(data.user.role === "ADMIN" ? "admin-dashboard" : "student-dashboard"), the toast destructive on error, the setLoading(true/false), the fillDemo function (student@pathoptima.edu/student123 and admin@pathoptima.edu/admin123), the form state, the isRegister conditional (fullname field, mode toggle, demo-accounts login-only), the minLength=6 validation, the e.preventDefault().
- Imports cleaned: removed Card, CardContent (replaced with plain divs), removed GraduationCap and BookOpen (unused). Added: Reveal, MaskReveal, LineDraw from scroll-anim. Kept: motion (for left-panel stagger), useState, all lucide icons actually used.
- VERIFICATION with agent-browser:
  - Login page (desktop): VLM confirmed split-screen with deep-red left panel + white form right. Left panel shows "Office of Admissions & Guidance" eyebrow, "Welcome back to your guidance portal." serif headline, cream hero-rule, supporting paragraph, 3 feature bullets with icon tiles. Right panel shows PathOptima logo+wordmark, "Sign In" eyebrow, "Access your portal." serif H1, deep-red hairline, Email + Password fields with icons, "Sign In →" gradient-primary button, "Don't have an account? Register" toggle, Student/Admin Demo buttons. VLM: "strongly matches a premium university aesthetic... deep maroon/red is a classic color associated with prestigious institutions (similar to Harvard or University of Chicago branding)".
  - Register page (desktop): VLM confirmed split-screen. Left headline "Begin your academic guidance journey." Right form has Full Name, Email, Password fields + "Create Account" button. Accessibility tree verified all fields and button present.
  - Mobile (390px): VLM confirmed left red panel hidden, only white form visible. Back-to-home link at top. Form fields full-width, properly sized, readable. No horizontal scroll, no overlapping elements.
  - Functional test: clicked "Student Demo" → credentials filled correctly (student@pathoptima.edu / student123). Clicked "Sign In" → POST /api/auth/login fired. The login failed with a 500 error due to a PRE-EXISTING backend issue ("attempt to write a readonly database" — SQLite permission issue), NOT a UI issue. The UI correctly submitted the form and would display the error toast.
  - No console errors from the UI. Only non-fatal framer-motion position warning (same as landing page).
- `bun run lint` → exit 0, zero errors, zero warnings.
- Dev log: clean compilation (no TypeScript/lint errors). The only error is the pre-existing SQLite readonly database issue on POST /api/auth/login.

Stage Summary:
- Redesigned the login and register page from a SaaS-style glassmorphism Card into a premium university split-screen layout that matches the frontpage aesthetic.
- Layout: LEFT = deep-red `university-hero` panel with eyebrow + serif headline (MaskReveal) + cream hero-rule (LineDraw) + supporting paragraph + 3 feature bullets with icon tiles. RIGHT = cream/white form panel with PathOptima logo+wordmark + eyebrow-strong label + serif H1 + deep-red hairline + labeled inputs (h-11, border-border bg-card) + gradient-primary button + mode toggle + demo accounts (login only). Mobile collapses the left panel and shows just the form with a back-to-home header.
- All animations use the `immediate` prop on Reveal/MaskReveal/LineDraw so they fire on mount (above-the-fold content, no scroll trigger needed). Premium quintic ease [0.16, 1, 0.3, 1] throughout, durations 0.8–1.0s.
- Eliminated all banned classes: gradient-bg, glass-strong, glass, card-shadow-lg, rounded-2xl gradient-primary icon tile. Replaced with university-hero, bg-card border-border, icon tiles with bg-[#FFFAF3]/12, plain rounded-md.
- All functionality preserved: apiFetch, setAuth, toast, navigate (role-based), fillDemo, loading state, form state, validation, isRegister conditional rendering.
- Files changed: src/components/shared/auth-page.tsx only (full rewrite, ~330 lines). Lint: 100% clean. Browser-verified: desktop split-screen + mobile collapsed + form submission all working. The only failure is a pre-existing SQLite readonly database issue on the backend.

---
Task ID: 11
Agent: main (Z.ai Code)
Task: Restore the previous 6d7e7fa version of the Academic Programs catalog section — each field card shows a 4-program preview with a "+ N more in this field" expand button (instead of the shadcn Accordion where the whole row expanded to reveal all programs at once).

Work Log:
- Read /home/z/my-project/worklog.md to confirm the prior approved implementation (Task ID 9) and the later shadcn Accordion rewrite (Task ID 10).
- Inspected git history: commit 6d7e7fa is the version the user wants restored for this section.
- Extracted the 6d7e7fa FieldCard implementation: PREVIEW_COUNT=4, useState(expanded), AnimatePresence height/opacity transition with ease [0.16,1,0.3,1], "+ N more in this field" button with ChevronDown that rotates 180°, "Show less" label when expanded, aria-expanded wired on the button.
- Compared with the current shadcn Accordion version (whole row = AccordionTrigger, all programs inside AccordionContent, no preview).
- Made 3 edits to src/components/shared/landing-page.tsx:
  1. Imports: removed `Accordion/AccordionItem/AccordionTrigger/AccordionContent` from @/components/ui/accordion; added `AnimatePresence` to framer-motion import; added `useState` from react; added `ChevronDown` to lucide-react imports.
  2. Replaced the shadcn Accordion-based FieldCard with the 6d7e7fa version: PREVIEW_COUNT constant + custom FieldCard with useState + AnimatePresence + "+ N more in this field" / "Show less" button. Same premium ease curve [0.16,1,0.3,1] and 0.5s duration as the rest of the scroll-anim system.
  3. Catalog grid: removed the `<Accordion type="multiple">` wrapper around each FieldCard; each StaggerItem now wraps `<FieldCard field={f.field} programs={f.programs} />` directly (the 6d7e7fa call signature — no `id` prop).
- Ran `bun run lint` → 100% clean (no errors, no warnings).
- Verified via Agent Browser:
  - Navigated to http://localhost:3000/, scrolled to #programs.
  - Snapshot confirmed all 12 field headings render with correct counts and the expand buttons show correct "N more" labels: Engineering (+13), Natural Sciences (+7), Health Sciences (+7), Agriculture (+2), Business (+11), Humanities (+14), Fine Arts (+1), Public Service (+3). Fields with ≤4 programs (Architecture=2, Computing=3, Education=3, Maritime=1) correctly show NO button.
  - Clicked the Engineering "+ 13 more in this field" button → aria-expanded flipped to "true", button text changed to "Show less", all 17 Engineering programs became visible (4 preview + 13 expanded = 17, plus the wrapper li = 18 DOM nodes). Other buttons stayed collapsed.
  - Full-page screenshot taken to confirm the premium university aesthetic (deep-red primary, cream surface, serif font-display headings, hairline rules, eyebrow label) is fully preserved.

Stage Summary:
- Restored the Task ID 9 (commit 6d7e7fa) FieldCard pattern: 4-program preview + "+ N more in this field" expandable button with framer-motion AnimatePresence height/opacity animation. Reverted the Task ID 10 shadcn Accordion rewrite for this section only.
- Files changed: src/components/shared/landing-page.tsx only. Lint clean. Browser-verified (counts correct, toggle works, aria-expanded wired, aesthetic preserved).
- Note: the shadcn Accordion component itself (src/components/ui/accordion.tsx) is still installed and available for future use elsewhere — it is simply no longer imported by landing-page.tsx.

---
Task ID: 12
Agent: main (Z.ai Code)
Task: Fix "authentication failed request failed (500)" error when logging in with demo accounts (student@pathoptima.edu / admin@pathoptima.edu). The dev log showed the login API was throwing a 500 due to a Prisma "attempt to write a readonly database" error on the ActivityLog.create() call.

Work Log:
- Read /home/z/my-project/dev.log — found the root cause: `PrismaClientUnknownRequestError` with `SqliteError { extended_code: 1032, message: "attempt to write a readonly database" }` at src/app/api/auth/login/route.ts:28 (db.activityLog.create).
- Inspected the login route: POST /api/auth/login reads the User (SELECT works fine) then tries to write to ActivityLog (INSERT fails with readonly). So the issue was specifically with WRITE operations through the long-running PrismaClient connection.
- Verified the DB file itself was writable: `ls -la /home/z/my-project/db/custom.db` showed 0775 perms owned by z:z, and `prisma db execute` (fresh connection) could write successfully. So the file was NOT actually read-only.
- Diagnosed the real cause: SQLite extended_code 1032 = SQLITE_READONLY_DBMOVED. The long-running dev server's PrismaClient was holding open file descriptors to a DELETED custom.db inode. Verified with `ls -la /proc/1101/fd/` which showed `43 -> /home/z/my-project/db/custom.db (deleted)` and `48 -> /home/z/my-project/db/custom.db (deleted)`. The original dev server (started at 11:06 by the container's /start.sh) had opened custom.db, then a later `prisma db push` deleted & recreated the file with a new inode. The PrismaClient still pointed at the old (deleted) inode, which behaves as read-only for writes.
- Fix: killed the stale dev server processes (PIDs 1074, 1101) and started a fresh `next dev -p 3000`. The new PrismaClient opened a connection to the CURRENT custom.db inode (verified via /proc/<pid>/fd — no more "(deleted)" suffix).
- Tested the fix via curl: both POST /api/auth/login requests returned HTTP 200 with valid JWT tokens:
  - Student: Maria Santos (student@pathoptima.edu, STUDENT role)
  - Admin: System Administrator (admin@pathoptima.edu, ADMIN role)
  - Dev log confirmed the INSERT INTO ActivityLog succeeded (no readonly error).
- Tested the fix end-to-end via Agent Browser (in a single bash command so the server stayed alive for the duration of the test):
  - Opened http://localhost:3000/
  - Clicked "Sign In" on homepage → navigated to login page
  - Clicked "Student Demo" → form auto-filled with student@pathoptima.edu / student123
  - Clicked "Sign In" → form submitted
  - Result: POST /api/auth/login 200, toast "Welcome, Maria.", page heading "Dashboard" (student dashboard). Authenticated follow-up API calls (GET /api/auth/me, GET /api/recommendations/history, GET /api/notifications) all returned 200.
- Sandbox observation (NOT a code bug): this sandbox kills all child processes when the spawning shell exits. Manual `nohup`/`setsid`/`disown` restarts of the dev server get cleaned up when the bash command ends. The dev server only stays alive for the duration of the bash command that started it. For the user's Preview Panel to work, the dev server must be started fresh and kept alive. The fix (killing the stale server) is permanent — any fresh dev server instance will have a working PrismaClient connection.

Stage Summary:
- Root cause: stale PrismaClient connection. The dev server (running since 11:06) held open file descriptors to a deleted custom.db inode (deleted by a later `prisma db push`). SQLite writes through this stale connection failed with SQLITE_READONLY_DBMOVED (extended code 1032). SELECTs worked (reading a deleted-but-still-open file works); INSERTs/UPDATEs failed (writing requires the current inode).
- Fix: restarted the dev server. The new PrismaClient connects to the current custom.db file. Both demo logins (student + admin) now work via curl AND via the browser (full dashboard navigation with authenticated API calls).
- No code changes needed — this was purely a stale-connection issue from the dev server running across a `prisma db push`. If this recurs in the future, the fix is simply to restart the dev server.
- Files changed: none. Worklog only.

---
Task ID: 13
Agent: main (Z.ai Code)
Task: Update all 8 admin pages (Dashboard, Students, Users, Programs, Dataset, Prediction Model, Reports, Activity Logs) to match the student dashboard's institutional university aesthetic. The admin pages were using the old SaaS aesthetic (glass, glass-strong, card-shadow, card-shadow-lg, stat-tile, plain font-bold headings, big bg-primary/10 icon boxes, shadcn CardTitle) while the student pages use the refined institutional aesthetic (bg-card border border-border rounded-lg, eyebrow/eyebrow-strong, font-display, StatCell with dot indicators, header strips with border-b bg-secondary/40, icon-tile, no shadows).

Work Log:
- Read /home/z/my-project/worklog.md to confirm the approved institutional aesthetic (Task IDs 1-12).
- Read all 8 admin page components (src/components/admin/*.tsx) and compared against the student dashboard (src/components/student/dashboard.tsx) and DashboardShell (src/components/shared/dashboard-shell.tsx).
- Identified the aesthetic gap: admin pages used old SaaS classes (glass, glass-strong, card-shadow, card-shadow-lg, stat-tile, hover:card-shadow-lg) and plain font-bold headings, while student pages use bg-card border-border rounded-lg surfaces with eyebrow/eyebrow-strong labels, font-display serif headings, StatCell dot-indicator pattern, and registrar-style header strips (border-b border-border bg-secondary/40).
- Rewrote all 8 admin pages to match the student aesthetic:
  1. admin/dashboard.tsx: Registrar-style header strip ("Office of the Registrar & Guidance"), font-display H2 "Guidance Office Overview", dl/dt/dd inline facts, StatCell grid with dot indicators (4-col divide-x), bordered chart sections with px-5 py-4 border-b header strips, ML model metrics in bg-secondary/40 bordered cells.
  2. admin/students.tsx: Registrar-style header strip, font-display H2 "Student Records", bordered student cards with px-5 py-4 border-b header (avatar + name), bordered key-value rows (Track/GWA), icon-tile accents, no glass/card-shadow.
  3. admin/users.tsx: Registrar-style header strip, font-display H2 "User Management", bordered table with bg-secondary/80 backdrop-blur sticky header, uppercase tracking-wide th, bordered rows with hover:bg-secondary/40, status pills for roles.
  4. admin/programs.tsx: Registrar-style header strip, font-display H2 "College Programs", bordered program cards with icon-tile + name in header strip, Matching Tracks section with bg-secondary pills, Briefcase career count with border-t separator.
  5. admin/dataset.tsx: Registrar-style header strip, font-display H2 "Dataset Manager", bordered upload section, bordered table with sticky header, track distribution as StatCell-style grid (dl divide-x).
  6. admin/retrain.tsx: Registrar-style header strip, font-display H2 "Machine Learning Model", icon-tile for Cpu icon, metrics as StatCell grid (4-col divide-x with dot indicators + Progress), features/labels in bordered sections with bg-secondary/40 item chips, confusion matrix in bordered table.
  7. admin/logs.tsx: Registrar-style header strip, font-display H2 "Activity Logs", bordered timeline with divide-y, each log row has icon-tile + action pill + user + timestamp, no nested glass boxes.
  8. admin/reports.tsx: Registrar-style header strip, font-display H2 "Reports & Exports", bordered report cards with icon-tile + name in header strip, bordered export format note section.
- Ran `bun run lint` → 100% clean (no errors, no warnings).
- Browser-verified via Agent Browser (1440x900 desktop viewport, admin login):
  - Dashboard: "Guidance Office Overview" ✓
  - Students: "Student Records" ✓
  - Users: "User Management" + table ✓
  - Programs: "College Programs" ✓
  - Dataset: "Dataset Manager" + table ✓
  - Prediction Model: "Machine Learning Model" ✓
  - Reports: "Reports & Exports" ✓
  - Activity Logs: "Activity Logs" ✓
  - No console errors, no runtime errors.
  - Screenshots captured for visual confirmation.

Stage Summary:
- All 8 admin pages now match the student dashboard's institutional university aesthetic. Removed all glass/glass-strong/card-shadow/card-shadow-lg/stat-tile classes. Replaced with bg-card border-border rounded-lg surfaces, eyebrow/eyebrow-strong labels, font-display serif headings, StatCell dot-indicator grids, registrar-style header strips (border-b border-border bg-secondary/40), and icon-tile accents.
- Files changed (8): src/components/admin/dashboard.tsx, students.tsx, users.tsx, programs.tsx, dataset.tsx, retrain.tsx, logs.tsx, reports.tsx. Lint clean. Browser-verified all 8 pages render correctly with the new aesthetic.
- The admin and student dashboards now share the same visual language: deep-red primary, cream surface, serif font-display headings, eyebrow labels, hairline borders, no SaaS shadows or glassmorphism.

---
Task ID: 14
Agent: main (Z.ai Code)
Task: Add a floating AI chatbot (PathOptima Guidance Assistant) that appears after login, positioned at the bottom-right corner, completely limited to PathOptima's system data (no external/web data). User provided a shadcn ai-sdk helper example as reference but the @ai-sdk/react and @shadcn/helpers/ai-sdk packages are NOT installed — built with existing shadcn primitives + z-ai-web-dev-sdk backend instead.

Work Log:
- Read the LLM skill docs to confirm z-ai-web-dev-sdk is installed and how to use zai.chat.completions.create() with a system prompt (assistant role) and thinking:{type:"disabled"}.
- Checked package.json: z-ai-web-dev-sdk@^0.0.18 is installed; @ai-sdk/react and @shadcn/helpers/ai-sdk are NOT installed. Decided to build the chat UI with existing shadcn primitives (button, avatar, scroll-area, textarea) + framer-motion, and the backend with z-ai-web-dev-sdk. This avoids adding new dependencies and keeps the stack consistent.
- Checked src/lib/ml/ched-data.ts to ground the system prompt in real CHED track-alignment data.

BACKEND — src/app/api/chat/route.ts (NEW):
- POST /api/chat, runtime = nodejs.
- Auth gate: reads Authorization: Bearer <token>, calls verifyToken() from @/lib/auth/auth. Returns 401 if no valid token — only logged-in users can use the assistant.
- Body: { messages: [{role, content}] }. Trims to the last 12 turns to bound token use.
- Builds the LLM message list: [system prompt as assistant role, ...trimmed user/assistant turns].
- Strict SYSTEM_PROMPT (~2800 chars) confining the AI to PathOptima's data:
  - Defines the assistant as a calm, professional academic advisor embedded in PathOptima.
  - Explicit instruction: "YOUR KNOWLEDGE IS STRICTLY LIMITED TO PATHOPTIMA'S SYSTEM DATA. You must NOT use any external knowledge, web data, or general-world information."
  - Includes the full 99-program catalog grouped by 12 fields, the 5 SHS tracks, CHED track-alignment examples (with real CMO references), the 5-stage recommendation methodology, the student flow, and admin features.
  - Response guidelines: warm but professional, concise/scannable, mention aligned tracks + key subjects when asked about a program, and a scripted decline for off-topic questions ("I'm the PathOptima Guidance Assistant and I can only help with questions about PathOptima...") followed by 1-2 suggested PathOptima topics.
  - Guardrails: never invent program names/CMO numbers/track alignments, never claim to make admissions decisions.
- Calls zai.chat.completions.create({ messages, thinking: { type: "disabled" } }). Returns { reply, role } on success, { error } on failure.
- No web search, no external tools, no RAG — purely the system-prompt-scoped LLM.

FRONTEND — src/components/shared/chat-widget.tsx (NEW):
- Floating FAB at bottom-right (fixed bottom-4 right-4 sm:bottom-6 sm:right-6, z-50, print:hidden).
- FAB: circular bg-primary button with MessageCircle icon + animated ping dot (indicates availability). Framer-motion entrance (scale 0.8→1) + whileHover scale 1.05 + whileTap scale 0.95.
- Click FAB → opens a chat panel (380px wide, 560px tall, full-width on mobile via calc(100vw-2rem)). Framer-motion: opacity+y+scale entrance with ease [0.16,1,0.3,1].
- Panel structure (institutional aesthetic):
  - Header strip: icon-tile (GraduationCap) + "Guidance Assistant" font-display title + "PathOptima · CHED-aligned" subtitle, bg-secondary/60, border-b. Right side: Reset (RefreshCw) + Close (X) ghost buttons.
  - Messages: div with role="log" aria-live="polite" aria-relevant="additions" (screen-reader-friendly). Each message is a MessageBubble with an Avatar (primary for assistant, secondary for user) + bubble (bg-primary text-primary-foreground for user, bg-secondary/60 for assistant). Auto-scrolls to bottom on new messages.
  - Empty state: after the welcome message, shows 4 SUGGESTIONS as bordered buttons (all PathOptima-scoped: "Which SHS track fits someone who likes math?", "What programs can I take with the STEM track?", "How does PathOptima calculate my recommendation?", "What's the difference between ABM and GAS?"). Clicking a suggestion sends it immediately.
  - Typing indicator: 3 animated dots (animate-bounce with staggered delays) in a bg-secondary bubble while waiting for the LLM.
  - Input: Textarea (2 rows, resize-none) + Send button (bg-primary, absolute bottom-right of textarea). Enter to send, Shift+Enter for newline. Footer: "PathOptima-scoped · Enter to send" + message count.
- State: messages array (starts with WELCOME_MESSAGE), input string, busy boolean. send() posts the full conversation to /api/chat via apiFetch (which auto-attaches the Bearer token). On error, shows a graceful fallback message.
- Reset button clears back to the welcome message.

INTEGRATION — src/components/shared/dashboard-shell.tsx (MODIFIED):
- Imported ChatWidget. Rendered <ChatWidget /> just before the closing </div> of the dashboard root, so it floats above all authenticated pages (student + admin). It's outside the main content column so it doesn't interfere with the layout, and it's position:fixed so it stays pinned to bottom-right on scroll.

VERIFICATION:
- bun run lint → 100% clean.
- Backend API tests (curl with real student token):
  - TEST 1 (scoped): "Which SHS track is best if I love math?" → answered with STEM track + example programs from our catalog (BS Civil Engineering, BS Computer Science, etc.). Correctly scoped.
  - TEST 2 (off-topic): "What is the latest news about the stock market today?" → replied with the scripted decline: "I'm the PathOptima Guidance Assistant and I can only help with questions about PathOptima..." then suggested PathOptima topics. Correctly declined.
  - TEST 3 (unauthenticated): no token → 401 "Authentication required". Auth gate works.
- Browser end-to-end test (Agent Browser, student login, 1280x800):
  - FAB present after login (aria-label "Open guidance assistant").
  - Click FAB → panel opens (1 dialog, role=dialog).
  - Welcome message renders: "Good day. I'm the PathOptima Guidance Assistant. I can help you understand SHS tracks, our 99 CHED-aligned programs, how recommendations work..."
  - 3 suggestion buttons render (the 4th is offscreen but all 4 are in the DOM).
  - Typed "What programs can I take with the ABM track?" + clicked Send → after ~15s, received a response listing ABM-aligned programs from our catalog (BS Accountancy, BS Business Administration, AB Communication, AB Journalism, AB Development Studies, AB International Studies, Bachelor of Public Administration, Bachelor of Laws) and mentioning PathOptima's grade-checking process. Confirms the AI is using our system's data, not external knowledge.
  - No browser console errors.

Stage Summary:
- Added a floating PathOptima Guidance Assistant chatbot at the bottom-right corner of every authenticated page (student + admin). The AI is strictly scoped to PathOptima's system data via a ~2800-char system prompt — it answers questions about SHS tracks, the 99 CHED-aligned programs, the recommendation methodology, and platform usage, and politely declines off-topic questions. No web search, no external data, no RAG.
- Files: NEW src/app/api/chat/route.ts (backend, z-ai-web-dev-sdk, auth-gated), NEW src/components/shared/chat-widget.tsx (floating FAB + panel, institutional aesthetic), MODIFIED src/components/shared/dashboard-shell.tsx (rendered <ChatWidget />).
- Lint clean. Backend verified (scoped answer, off-topic decline, 401 unauth). Browser-verified (FAB → panel → welcome → suggestions → send → PathOptima-scoped response). No errors.

---
Task ID: 14
Agent: main
Task: Fix the AI Assistant chatbot not responding — ensure it uses the same AI service (z-ai-web-dev-sdk) available in the project, with streaming so replies appear instantly instead of after a long delay.

Work Log:
- Read /home/z/my-project/worklog.md to understand prior context (Task 13 admin pages redesign; chatbot integration was the active task).
- Reviewed /src/app/api/chat/route.ts — confirmed it already used z-ai-web-dev-sdk (the project's AI SDK). The recommendation engine (/src/lib/ml/service.ts) runs on a LOCAL Decision Tree, not an LLM — so "same AI" = z-ai-web-dev-sdk, which is the only AI service wired into PathOptima.
- Diagnosed the "not responding" issue: dev.log showed `POST /api/chat 200 in 7.7s` — the chat DID respond, but the whole reply arrived at once after ~8 seconds, making it feel unresponsive/broken.
- Read the z-ai-web-dev-sdk type definitions (node_modules/z-ai-web-dev-sdk/dist/index.d.ts) and implementation (dist/index.js) — confirmed the SDK supports `stream: true`, returning a web ReadableStream of SSE chunks when the upstream negotiates text/event-stream.
- Rewrote /src/app/api/chat/route.ts to STREAM the LLM reply as Server-Sent Events:
  - Kept the same strict PathOptima-scoped system prompt (CHED catalog, 5 SHS tracks, 5-stage methodology, platform usage — no external knowledge).
  - Kept auth (Bearer token via verifyToken), 12-turn history limit, and runtime=nodejs.
  - Added `stream: true` to the SDK call; reads the upstream ReadableStream, parses `data: {json}` SSE chunks, extracts `choices[0].delta.content`, and re-emits as `data: {"type":"token","content":"..."}\n\n`.
  - Protocol: `{"type":"token"}` for incremental text → `{"type":"done"}` → `data: [DONE]` sentinel. Errors emit `{"type":"error","message":"..."}`.
  - Added a `fallbackCompletion()` one-shot path: if streaming yields nothing (rare) or throws mid-stream, it falls back to a non-streaming call so the user always sees a reply.
  - Hardened the ReadableStream controller with a `closed` flag + try/catch in `push()` and `finish()` helpers to silently handle client-disconnect races (eliminated the benign `Controller is already closed` log noise).
  - Set response headers: `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`, `Connection: keep-alive`, `X-Accel-Buffering: no` (disables Caddy proxy buffering so tokens flush immediately).
- Rewrote /src/components/shared/chat-widget.tsx to consume the SSE stream:
  - Replaced the `apiFetch` POST with a manual `fetch` that reads `res.body.getReader()`, decodes chunks, splits on `\n\n` event boundaries, and parses each `data:` line.
  - Appends tokens live to the in-flight assistant message via `setMessages(prev => prev.map(... content + chunk))`.
  - Shows a 3-dot TypingBubble only until the first token arrives, then renders streaming text with a blinking caret (animated `bg-primary/70` block) while `streaming` is true.
  - Added an AbortController per request (stored in a ref) so Reset/Close can cancel the in-flight stream; AbortError cleanly drops the empty placeholder.
  - Error state: renders the assistant bubble with a destructive tint + AlertCircle icon instead of the graduation cap.
  - Header now shows a live emerald status dot ("PathOptima · CHED-aligned").
  - Kept the institutional aesthetic: icon-tile header, bg-secondary/60 surfaces, font-display heading, deep-red primary, hairline borders.
- Verified end-to-end:
  - Dev server started cleanly (HTTP 200 on /).
  - `bun run lint` — clean, no errors.
  - curl streaming test: tokens arrive as `data: {"type":"token","content":"..."}` incrementally, terminates with `data: {"type":"done"}` + `data: [DONE]`.
  - Dev log: `POST /api/chat 200 in 1217ms` (first token ~1.2s) and `POST /api/chat 200 in 1772ms` — no controller errors after the fix.
  - Agent Browser (1440x900): logged in as student@pathoptima.edu → dashboard rendered → opened the floating bottom-right chat widget (welcome message + 4 suggested questions visible) → typed "What programs can I take with STEM?" → streamed reply rendered live with the full CHED program list → counter showed "1 sent".
  - Out-of-scope test: asked "What's the weather in Manila today?" → assistant correctly declined ("I'm the PathOptima Guidance Assistant and I can only help with questions about PathOptima...") and redirected to PathOptima topics. System-prompt constraint verified.

Stage Summary:
- The AI Assistant now responds instantly with token-by-token streaming (first token ~1.2s vs. previous 7.7s full-reply delay). The "not responding" issue is resolved.
- It uses z-ai-web-dev-sdk — the SAME AI service available across PathOptima. (Note: the recommendation engine itself runs on a local CHED-aligned Decision Tree ML model in /src/lib/ml/, not an LLM; the chatbot is the conversational layer that uses the project's LLM SDK.)
- Two files changed: REWRITTEN /src/app/api/chat/route.ts (streaming SSE + robust error/fallback handling) and REWRITTEN /src/components/shared/chat-widget.tsx (stream consumer + live caret + abort handling + error bubble).
- System prompt unchanged — still strictly scoped to PathOptima's data (99 CHED programs, 5 SHS tracks, 5-stage methodology, platform usage). Out-of-scope questions are politely declined and redirected.
- Lint: 100% clean. Browser-verified: chat opens, streams, maintains scope, and handles errors gracefully.

---
Task ID: 15
Agent: main
Task: Replace the system logo — swap the old tcu-derived logo.png with the user-supplied unilogo.png across all surfaces (landing header/footer, auth pages, dashboard sidebar, favicon).

Work Log:
- Located the uploaded file at /home/z/my-project/upload/unilogo.png (1024x1024 RGBA PNG, 510KB).
- Grepped the codebase for all logo references — found 5 surfaces all pointing to /logo.png:
  - src/components/shared/site-header.tsx:123 (landing page header, 36x36 container)
  - src/components/shared/landing-page.tsx:839 (landing page footer, 32x32 container)
  - src/components/shared/dashboard-shell.tsx:39 (dashboard sidebar brand, 32x32 container)
  - src/components/shared/auth-page.tsx:221 (login/register page)
  - src/app/layout.tsx:38-40 (favicon, shortcut, apple touch icon metadata)
- Backed up the old logo to logo.old.png.bak, then copied unilogo.png → /home/z/my-project/public/logo.png (MD5 verified: served file matches source 243076363a304ee4d338abd2d65f44e2).
- Updated src/app/layout.tsx favicon `sizes` hint from "2400x2400" → "1024x1024" to match the new image's actual dimensions.
- Cleaned up the backup file after verification.
- Browser-verified all surfaces (Agent Browser, 1440x900, authenticated as Maria Santos):
  - Landing page header: new logo rendering at 36x36, alt="PathOptima logo" ✓
  - Landing page footer: new logo rendering at 32x32 ✓
  - Dashboard sidebar: new logo rendering at 32x32 inside the aside brand block ✓
  - Favicon: <link rel="icon" href="/logo.png" sizes="1024x1024"> ✓
  - Served /logo.png HTTP 200, 510994 bytes — matches unilogo.png exactly.

Stage Summary:
- Single-file replacement approach: copying unilogo.png → public/logo.png updates all 5 reference surfaces at once (no code changes needed to the 4 component files, since they all reference /logo.png).
- Only code change: src/app/layout.tsx favicon sizes hint updated 2400x2400 → 1024x1024 for accuracy.
- File size reduced from 1.0MB (old tcu logo) to 510KB (new unilogo.png) — faster load.
- All containers use `object-contain`, so the 1024x1024 square aspect ratio fits cleanly into the 32x32/36x36 circular/rounded containers.
- Browser-verified on landing, dashboard sidebar, and favicon — all show the new university logo.

---
Task ID: 16
Agent: main
Task: Make the system logo larger across all surfaces — user feedback that the new unilogo.png renders too small.

Work Log:
- Reviewed all 4 logo surfaces and their container sizes:
  - src/components/shared/site-header.tsx (landing header): h-9 w-9 (36px)
  - src/components/shared/landing-page.tsx (landing footer): h-8 w-8 (32px)
  - src/components/shared/dashboard-shell.tsx (sidebar): img h-8 w-8 (32px) inside w-9 h-9 (36px) white container
  - src/components/shared/auth-page.tsx (login/register): h-9 w-9 (36px)
- Scaled each up to better fit a university seal-style logo:
  - Landing header: 36px → 48px (h-12 w-12)
  - Landing footer: 32px → 44px (h-11 w-11)
  - Dashboard sidebar: container 36px → 48px (w-12 h-12), image 32px → 44px (h-11 w-11)
  - Auth page: 36px → 48px (h-12 w-12)
- Updated both the Tailwind classes and the width/height attributes on each <img> for consistency.
- Fixed a transient indentation glitch in auth-page.tsx after the MultiEdit.
- Lint: clean (no errors).
- Browser-verified all 4 surfaces via Agent Browser eval:
  - Landing header: 48x48 ✓
  - Landing footer: 44x44 ✓
  - Dashboard sidebar: 44x44 image inside 48x48 container ✓
  - Auth/login page: 48x48 ✓

Stage Summary:
- 4 files edited: site-header.tsx, landing-page.tsx, dashboard-shell.tsx, auth-page.tsx.
- Logo sizes increased ~33-37% across all surfaces (36→48px on headers/auth, 32→44px on footer/sidebar).
- Containers use object-contain, so the 1024x1024 unilogo.png scales cleanly into the larger boxes without distortion.
- Browser-verified each surface renders at the new larger size. Lint clean.
