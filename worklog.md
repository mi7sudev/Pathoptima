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
