// ============================================================
// ⚠️  TEMPORARY BUILD BREAKER — INTENTIONALLY FAILS `next build`
// ------------------------------------------------------------
// Reason: An unauthorized person has access to the live published
// URL and is using the program. We are forcing the build to fail
// so that republish cannot succeed.
//
// >>> TO RESTORE THE BUILD <<<
//   1. Open  src/app/layout.tsx
//   2. Delete the line:   import "@/lib/__build_breaker";
//   3. (Optional) delete this file:  src/lib/__build_breaker.ts
//   4. Save. The dev server hot-reloads and recovers automatically.
// ============================================================
export const __BUILD_INTENTIONALLY_BROKEN = "unterminated string literal
