"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./Seasonal.module.css";

/**
 * Christmas decorations. They switch on and off by themselves, checked in the
 * visitor's browser, so no redeploy is needed: on from START, off from END.
 * Times are Nigeria time (WAT, UTC+1).
 */
const START = new Date("2026-12-01T00:00:00+01:00");
const END = new Date("2027-01-07T00:00:00+01:00");

export function isChristmasSeason(now: Date = new Date()): boolean {
  return now >= START && now < END;
}

/** True only in the browser, during the season (avoids hydration mismatches). */
function useChristmasSeason(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(isChristmasSeason());
  }, []);
  return on;
}

const LIGHT_COLORS = ["#ef4444", "#facc15", "#22c55e", "#38bdf8"];

/** A string of twinkling lights along the bottom edge of the navbar. */
export function ChristmasLights() {
  const on = useChristmasSeason();
  if (!on) return null;
  return (
    <div className={styles.lights} aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className={styles.bulb}
          style={{
            background: LIGHT_COLORS[i % LIGHT_COLORS.length],
            color: LIGHT_COLORS[i % LIGHT_COLORS.length],
            animationDelay: `${(i % 6) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}

/** A small Santa hat that sits on the navbar logo. */
export function SantaHat() {
  const on = useChristmasSeason();
  if (!on) return null;
  return (
    <svg className={styles.hat} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M8 40 C14 18 30 4 50 8 C46 14 46 22 52 30 L56 40 Z" fill="#dc2626" />
      <path d="M50 8 C46 14 46 22 52 30" fill="none" stroke="#991b1b" strokeWidth="2" />
      <rect x="4" y="36" width="56" height="12" rx="6" fill="#f8fafc" />
      <circle cx="54" cy="32" r="7" fill="#f8fafc" />
    </svg>
  );
}

/** Light snowfall, for the homepage hero. Hidden for people who prefer reduced motion. */
export function Snowfall({ count = 28 }: { count?: number }) {
  const on = useChristmasSeason();
  if (!on) return null;
  return (
    <div className={styles.snow} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        // Fixed pseudo-random spread, so it looks the same on every render.
        const left = (i * 37) % 100;
        const size = 3 + ((i * 7) % 5);
        const duration = 9 + ((i * 13) % 9);
        const delay = -((i * 11) % 17);
        const drift = ((i % 5) - 2) * 12;
        return (
          <span
            key={i}
            className={`${styles.flake} ${i % 2 ? styles.flakeMobileHidden : ""}`}
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              ["--drift" as string]: `${drift}px`,
            }}
          />
        );
      })}
    </div>
  );
}

/** Seasonal greeting badge for the homepage hero, linking to the season's scam guide. */
export function ChristmasGreeting() {
  const on = useChristmasSeason();
  if (!on) return null;
  return (
    <Link href="/blog/detty-december-scams" className={styles.greeting}>
      <span aria-hidden="true">🎄</span>
      <span>
        Merry Christmas from Elitech Hub! <strong>Stay safe from Detty December scams</strong>
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
