"use client";

import { usePathname } from "next/navigation";
import { FloatingChatbot } from "./FloatingWidgets";
import LeadPopup from "./LeadPopup";
import ResearchBanner from "./ResearchBanner";
import { FloatingWhatsApp } from "./WhatsApp";
import { ChannelBar } from "./ChannelJoin";
import ConversionTracking from "./ConversionTracking";

/**
 * Renders public-facing floating widgets (WhatsApp, chatbot, lead popup)
 * only on non-dashboard pages. They are hidden on /admin and /writer routes
 * so they don't clutter the CMS interface.
 */
export default function PublicWidgets() {
  const pathname = usePathname();

  // Hide all floating widgets inside the admin / writer dashboards
  const isDashboard =
    pathname.startsWith("/admin") || pathname.startsWith("/writer") || pathname.startsWith("/researcher");

  if (isDashboard) return null;

  return (
    <>
      <FloatingWhatsApp />
      <FloatingChatbot />
      <LeadPopup />
      <ChannelBar />
      <ResearchBanner />
      <ConversionTracking />
    </>
  );
}
