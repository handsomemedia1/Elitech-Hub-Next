"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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

type Picture = { src: string; width: number; height: number; alt: string };

// The message is part of each picture, so the alt text repeats it in full.
const CHRISTMAS: Picture = {
  src: "/images/holidays/christmas.webp",
  width: 1280,
  height: 720,
  alt: "Merry Christmas. May this Christmas bring you joy, peace and new opportunities to learn, grow and thrive. From all of us at Elitech Hub.",
};
const BOXING: Picture = {
  src: "/images/holidays/boxing-day.webp",
  width: 1080,
  height: 1080,
  alt: "Happy Boxing Day. Today, we celebrate the spirit of giving, gratitude and togetherness. May this Boxing Day bring you more joy, more opportunities and continued success. From all of us at Elitech Hub.",
};
const NEW_YEAR: Picture = {
  src: "/images/holidays/new-year.webp",
  width: 1280,
  height: 853,
  alt: "Happy New Year 2027. May this New Year bring you greater opportunities, fresh ideas and continued success. Thank you for being part of the Elitech Hub community. Here's to a brighter, smarter and more empowered year ahead!",
};

const CARDS: Record<Holiday, { title: string; pictures: Picture[]; href: string; link: string }> = {
  christmas: {
    title: "Merry Christmas",
    pictures: [CHRISTMAS],
    href: "/blog/detty-december-scams",
    link: "Stay safe from Detty December scams",
  },
  boxing: {
    title: "Happy Boxing Day",
    pictures: [BOXING],
    href: "/blog/new-laptop-checks-powershell",
    link: "Got a new laptop? Do these checks first",
  },
  both: {
    title: "Merry Christmas and Happy Boxing Day",
    pictures: [CHRISTMAS, BOXING],
    href: "/blog/detty-december-scams",
    link: "Stay safe from Detty December scams",
  },
  newyear: {
    title: "Happy New Year 2027",
    pictures: [NEW_YEAR],
    href: "/programs",
    link: "See the 2027 classes",
  },
};

/**
 * Greeting at the top of the homepage. The special days get their
 * own picture; the rest of the season gets a small badge.
 */
export function ChristmasGreeting() {
  const on = useChristmasSeason();
  const holiday = useHoliday();
  if (!on) return null;

  if (holiday) {
    const card = CARDS[holiday];
    return (
      <section className={`${styles.card} ${styles[`card_${holiday}`]}`} aria-label={card.title}>
        <div className={styles.pictures}>
          {card.pictures.map((p) => (
            <Image key={p.src} src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 768px) 90vw, 440px" style={{ flexGrow: p.width / p.height }} />
          ))}
        </div>
        <Link href={card.href} className={styles.cardLink}>
          {card.link} <span aria-hidden="true">→</span>
        </Link>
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
