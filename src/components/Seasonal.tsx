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

export type Holiday = "christmas" | "boxing" | "both" | "newyear";

/** Special days with their own message and design. All other season days use the general one. */
const HOLIDAYS: { id: Holiday; from: string; to: string }[] = [
  { id: "christmas", from: "2026-12-25", to: "2026-12-26" },
  { id: "boxing", from: "2026-12-26", to: "2026-12-27" },
  { id: "both", from: "2026-12-27", to: "2026-12-29" },
  { id: "newyear", from: "2027-01-01", to: "2027-01-04" },
];

export function getHoliday(now: Date = new Date()): Holiday | null {
  const at = (day: string) => new Date(`${day}T00:00:00+01:00`);
  return HOLIDAYS.find((h) => now >= at(h.from) && now < at(h.to))?.id ?? null;
}

function useHoliday(): Holiday | null {
  const [holiday, setHoliday] = useState<Holiday | null>(null);
  useEffect(() => {
    setHoliday(getHoliday());
  }, []);
  return holiday;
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
const NEW_YEAR_COLORS = ["#facc15", "#fff7d6"];

/** A string of twinkling lights along the bottom edge of the navbar. */
export function ChristmasLights() {
  const on = useChristmasSeason();
  const colors = useHoliday() === "newyear" ? NEW_YEAR_COLORS : LIGHT_COLORS;
  if (!on) return null;
  return (
    <div className={styles.lights} aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className={styles.bulb}
          style={{
            background: colors[i % colors.length],
            color: colors[i % colors.length],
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
  const holiday = useHoliday();
  if (!on || holiday === "newyear") return null;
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
  const holiday = useHoliday();
  if (!on) return null;
  return (
    <div className={`${styles.snow} ${holiday ? styles[`scene_${holiday}`] : ""}`} aria-hidden="true">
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

const CARDS: Record<Holiday, { art: string; title: string; text: string; href: string; link: string }> = {
  christmas: {
    art: "christmas-tree",
    title: "Merry Christmas",
    text: "From all of us at Elitech Hub. Thank you for learning and building with us this year. Enjoy today with the people you love.",
    href: "/blog/detty-december-scams",
    link: "Stay safe from Detty December scams",
  },
  boxing: {
    art: "boxing-gifts",
    title: "Happy Boxing Day",
    text: "From all of us at Elitech Hub. Rest, share what you have, and enjoy the leftover jollof.",
    href: "/blog/new-laptop-checks-powershell",
    link: "Got a new laptop? Do these checks first",
  },
  both: {
    art: "christmas-tree",
    title: "Merry Christmas and Happy Boxing Day",
    text: "From all of us at Elitech Hub. We hope you're resting well and spending time with the people who matter.",
    href: "/blog/detty-december-scams",
    link: "Stay safe from Detty December scams",
  },
  newyear: {
    art: "new-year-fireworks",
    title: "Happy New Year 2027",
    text: "From all of us at Elitech Hub. May this be the year you learn it, build it and finish it.",
    href: "/programs",
    link: "See the 2027 classes",
  },
};

/**
 * Greeting at the top of the homepage. The special days get a full card with
 * their own artwork; the rest of the season gets a small badge.
 */
export function ChristmasGreeting() {
  const on = useChristmasSeason();
  const holiday = useHoliday();
  if (!on) return null;

  if (holiday) {
    const card = CARDS[holiday];
    return (
      <section className={`${styles.card} ${styles[`card_${holiday}`]}`} aria-label={card.title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/holidays/${card.art}.svg`} alt="" width={360} height={360} className={styles.cardArt} />
        <div className={styles.cardBody}>
          <p className={styles.cardTitle}>{card.title}</p>
          <p className={styles.cardText}>{card.text}</p>
          <Link href={card.href} className={styles.cardLink}>
            {card.link} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    );
  }

  const newYear = new Date() >= new Date("2027-01-01T00:00:00+01:00");
  return (
    <Link href={newYear ? "/programs" : "/blog/detty-december-scams"} className={styles.greeting}>
      <span aria-hidden="true">{newYear ? "🎆" : "🎄"}</span>
      <span>
        {newYear ? "Happy New Year" : "Merry Christmas"} from Elitech Hub!{" "}
        <strong>{newYear ? "See the 2027 classes" : "Stay safe from Detty December scams"}</strong>
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
