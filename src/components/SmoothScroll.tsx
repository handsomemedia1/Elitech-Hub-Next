"use client";

/**
 * Previously wrapped the site in Lenis "smooth" scrolling. That hijacked the
 * browser's native scroll: slower wheel response, broken keyboard/anchor
 * jumps and no respect for reduced-motion settings. Native scrolling (with
 * `scroll-behavior: smooth` for in-page anchors in globals.css) is faster and
 * more accessible, so this is now a pass-through kept for its call sites.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
