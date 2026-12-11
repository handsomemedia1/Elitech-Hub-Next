"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { WhatsappLogo } from "@/components/icons";
import { pageWhatsAppMessage, trackWhatsAppClick, whatsappLink } from "@/lib/whatsapp";
import styles from "./WhatsApp.module.css";

/** Link that opens a WhatsApp chat with Elitech Hub and records the click. */
export function WhatsAppLink({
  message,
  source,
  className,
  children,
}: {
  message?: string;
  source: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackWhatsAppClick(source)}
    >
      {children}
    </a>
  );
}

/** Floating "Chat on WhatsApp" button, stacked above the AI chatbot button. */
export function FloatingWhatsApp() {
  const pathname = usePathname();
  return (
    <a
      href={whatsappLink(pageWhatsAppMessage(pathname))}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.fab}
      aria-label="Chat with Elitech Hub on WhatsApp"
      onClick={() => trackWhatsAppClick("floating_button")}
    >
      <WhatsappLogo size={30} aria-hidden="true" />
      <span className={styles.fabLabel}>Chat with us</span>
    </a>
  );
}

/** In-article call to action that opens a pre-filled WhatsApp chat. */
export function WhatsAppArticleCTA({
  message,
  source,
  kicker = "Free advice",
  title = "Not sure where to start in cybersecurity?",
  text = "Send us your background and goals on WhatsApp. We'll tell you honestly where to begin, with no pressure to sign up.",
  button = "Message us on WhatsApp",
}: {
  message: string;
  source: string;
  kicker?: string;
  title?: string;
  text?: string;
  button?: string;
}) {
  return (
    <aside className={styles.cta} aria-label="Chat with Elitech Hub on WhatsApp">
      <div className={styles.ctaHead}>
        <span className={styles.ctaIcon}>
          <WhatsappLogo size={26} aria-hidden="true" />
        </span>
        <span className={styles.ctaKicker}>{kicker}</span>
      </div>
      <p className={styles.ctaTitle}>{title}</p>
      <p className={styles.ctaText}>{text}</p>
      <WhatsAppLink message={message} source={source} className={styles.ctaButton}>
        <WhatsappLogo size={20} aria-hidden="true" /> {button}
      </WhatsAppLink>
    </aside>
  );
}
