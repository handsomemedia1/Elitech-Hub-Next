// Conversion tracking. Events go to the Google Tag Manager dataLayer, which is
// only loaded after the visitor accepts analytics cookies.
//
// Every conversion also carries where the visitor first arrived (landing page,
// referrer, utm tags), so a bootcamp payment can be traced back to the blog
// post that brought the person in, even if they paid on a later visit.
//
// Event names follow GA4's recommended events where one fits:
//   generate_lead     form that asks us to get back to the person
//   sign_up           newsletter / account sign-up
//   begin_checkout    Paystack checkout started
//   purchase          Paystack payment verified
//   affiliate_click   click on a /go/<slug> product link
//   whatsapp_click    click on a link that opens a WhatsApp chat with us
//   channel_join_click  click to join the free WhatsApp or Telegram channel
import { readConsent } from "./consent";

/** The GA4 property that Tag Manager container GTM-KK4JHHMT loads. */
const GA4_ID = "G-JDFJL7WM7Y";

const FIRST_TOUCH_KEY = "elitech_first_touch";

type FirstTouch = {
  first_landing_page: string;
  first_referrer: string;
  first_utm_source?: string;
  first_utm_medium?: string;
  first_utm_campaign?: string;
};

/** Remembers how the visitor first arrived. Stored only with analytics consent. */
export function recordFirstTouch() {
  if (typeof window === "undefined" || readConsent() !== "granted") return;
  try {
    if (localStorage.getItem(FIRST_TOUCH_KEY)) return;
    const q = new URLSearchParams(window.location.search);
    let referrer = "direct";
    if (document.referrer) {
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      referrer = host === window.location.hostname.replace(/^www\./, "") ? "internal" : host;
    }
    const touch: FirstTouch = {
      first_landing_page: window.location.pathname,
      first_referrer: referrer,
      first_utm_source: q.get("utm_source") || undefined,
      first_utm_medium: q.get("utm_medium") || undefined,
      first_utm_campaign: q.get("utm_campaign") || undefined,
    };
    localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(touch));
  } catch {
    /* storage blocked: tracking still works without first-touch data */
  }
}

function firstTouch(): Partial<FirstTouch> {
  try {
    return JSON.parse(localStorage.getItem(FIRST_TOUCH_KEY) || "{}");
  } catch {
    return {};
  }
}

/**
 * Pushes an event to the dataLayer. Never throws, never sends personal data.
 * Don't name a parameter source, medium or campaign: Google Analytics reads
 * those as where the visitor came from. Use click_source for the button.
 */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[] };
  if (!w.dataLayer) return;
  const data = { page: window.location.pathname, ...firstTouch(), ...params };
  w.dataLayer.push({ event, ...data });
  // The Tag Manager container has a Google tag but no event tags, so send the
  // event to Google Analytics directly. Remove this if event tags are added there.
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.('event', event, { ...data, send_to: GA4_ID });
}

/** Tracks a purchase once per payment reference, even if the thank-you page is reloaded. */
export function trackPurchaseOnce(reference: string, params: Record<string, unknown>) {
  const key = `elitech_purchase_${reference}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    /* if storage is blocked, a reload may count twice; acceptable */
  }
  track("purchase", { transaction_id: reference, ...params });
}
