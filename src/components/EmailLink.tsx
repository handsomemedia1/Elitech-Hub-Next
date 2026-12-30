"use client";

import { useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from "react";

const noSubscription = () => () => {};

/**
 * Email link that survives Cloudflare. Cloudflare rewrites "mailto:" links in
 * the page's HTML to /cdn-cgi/l/email-protection, which is a dead address for
 * crawlers and for visitors without JavaScript. So the HTML links to the
 * contact page, and the browser swaps in the email address once it is running.
 */
export default function EmailLink({
  email = "info@elitechub.com",
  subject,
  children,
  ...rest
}: { email?: string; subject?: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const mailto = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return (
    <a {...rest} href={ready ? mailto : "/contact"}>
      {children}
    </a>
  );
}
