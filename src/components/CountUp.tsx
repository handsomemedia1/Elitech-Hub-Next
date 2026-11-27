"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Props {
  end: number;
  suffix?: string;
  prefix?: string;
  duration?: number; // ms
  className?: string;
}

/**
 * CountUp — Next.js Client Component
 * Numbers animate from 0 to their target value when they scroll into view.
 * Uses requestAnimationFrame for buttery-smooth 60fps counting.
 * Impossible to do without JS hydration — only works because Next.js
 * hydrates this as a Client Component after SSR.
 */
export default function CountUp({
  end,
  suffix = "",
  prefix = "",
  duration = 2000,
  className = "",
}: Props) {
  // Start at the real value so the server-rendered HTML (what Google, AI
  // crawlers and no-JS visitors read) shows the true number. Rendering 0 here
  // made crawlers read "16" + "0" as "160 Weeks".
  const [count, setCount] = useState(end);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  // Before the first paint, reset to 0 so the count-up animation can play.
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setCount(0);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          observer.unobserve(el);

          const startTime = performance.now();
          const step = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(step);
            else setCount(end);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}{count}{suffix}
    </span>
  );
}
