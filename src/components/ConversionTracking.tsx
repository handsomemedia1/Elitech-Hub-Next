"use client";

import { useEffect } from "react";
import { recordFirstTouch, track } from "@/lib/analytics";
import { subscribeConsent } from "@/lib/consent";

/**
 * Site-wide tracking that needs no changes to individual pages:
 * - remembers the visitor's first landing page (after consent);
 * - records clicks on /go/<slug> affiliate links in any blog post.
 */
export default function ConversionTracking() {
  useEffect(() => {
    recordFirstTouch();
    const unsubscribe = subscribeConsent(recordFirstTouch);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname.startsWith("/go/")) {
        track("affiliate_click", {
          product: url.pathname.slice(4).replace(/\/$/, ""),
          link_text: (a.textContent || "").trim().slice(0, 80),
        });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      unsubscribe();
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, []);

  return null;
}
