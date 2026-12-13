"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { BellRinging, TelegramLogo, WhatsappLogo, X } from "@/components/icons";
import { activeChannels, COMMUNITY, trackChannelClick, type Channel } from "@/lib/community";
import styles from "./ChannelJoin.module.css";

function ChannelIcon({ channel, size }: { channel: Channel; size: number }) {
  return channel.key === "whatsapp" ? (
    <WhatsappLogo size={size} aria-hidden="true" />
  ) : (
    <TelegramLogo size={size} aria-hidden="true" />
  );
}

/** One "Join on WhatsApp / Telegram" button per channel that has a link. */
export function ChannelButtons({ source, className }: { source: string; className?: string }) {
  return (
    <div className={`${styles.buttons} ${className ?? ""}`}>
      {activeChannels().map((c) => (
        <a
          key={c.key}
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.button} ${c.key === "whatsapp" ? styles.whatsapp : styles.telegram}`}
          onClick={() => trackChannelClick(c.key, source)}
        >
          <ChannelIcon channel={c} size={20} /> Join on {c.name}
        </a>
      ))}
    </div>
  );
}

/** Join box for articles and pages. */
export function ChannelJoinBox({
  source,
  kicker = "Free scam alerts",
  title = "Get scam alerts before they reach you",
  text = "Join the Elitech Hub channel for new scams going round in Nigeria, quick security tips and our newest guides. Free, no spam, leave any time.",
}: {
  source: string;
  kicker?: string;
  title?: string;
  text?: string;
}) {
  return (
    <aside className={styles.box} aria-label="Join the Elitech Hub channel">
      <div className={styles.head}>
        <span className={styles.icon}>
          <BellRinging size={24} aria-hidden="true" />
        </span>
        <span className={styles.kicker}>{kicker}</span>
      </div>
      <p className={styles.title}>{title}</p>
      <p className={styles.text}>{text}</p>
      <ChannelButtons source={source} />
    </aside>
  );
}

const BAR_KEY = "elitech_channel_bar_closed";
const BAR_HIDE_DAYS = 7;

/**
 * Small "Free scam alerts" bar at the bottom of the screen. It only appears
 * after the visitor has scrolled a third of the page or stayed 25 seconds,
 * covers no content, and stays closed for a week once dismissed, so it
 * doesn't count as an intrusive interstitial.
 */
export function ChannelBar() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const hidden = pathname.startsWith(COMMUNITY.PAGE_PATH);

  useEffect(() => {
    if (hidden) return;
    try {
      const closed = Number(localStorage.getItem(BAR_KEY) || 0);
      if (closed && Date.now() - closed < BAR_HIDE_DAYS * 864e5) return;
    } catch {
      return;
    }
    let done = false;
    const open = () => {
      if (done) return;
      done = true;
      setShow(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.33) open();
    };
    const timer = window.setTimeout(open, 25000);
    window.addEventListener("scroll", onScroll, { passive: true });
    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    return cleanup;
  }, [hidden]);

  if (!show || hidden) return null;

  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(BAR_KEY, String(Date.now()));
    } catch {
      /* private mode: just hide for this page */
    }
  };

  const first = activeChannels()[0];
  return (
    <div className={styles.bar} role="complementary" aria-label="Join the Elitech Hub channel">
      <BellRinging size={20} aria-hidden="true" className={styles.barBell} />
      <span className={styles.barText}>
        <span className={styles.barLong}>
          Free scam alerts<span className={styles.barExtra}> &amp; cyber tips</span>
        </span>
        <span className={styles.barShort}>Scam alerts</span>
      </span>
      <a
        href={first.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.barButton} ${first.key === "whatsapp" ? styles.whatsapp : styles.telegram}`}
        onClick={() => trackChannelClick(first.key, "channel_bar")}
      >
        <ChannelIcon channel={first} size={16} /> Join
      </a>
      <button type="button" className={styles.barClose} onClick={close} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
}

/** Round channel icons for the footer. */
export function ChannelIcons({ className }: { className?: string }) {
  return (
    <span className={className}>
      {activeChannels().map((c) => (
        <a
          key={c.key}
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Elitech Hub ${c.name} channel`}
          onClick={() => trackChannelClick(c.key, "footer")}
        >
          <ChannelIcon channel={c} size={20} />
        </a>
      ))}
    </span>
  );
}

/** Text link to the /community page. */
export function CommunityLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Link href={COMMUNITY.PAGE_PATH} className={className}>
      {children}
    </Link>
  );
}
