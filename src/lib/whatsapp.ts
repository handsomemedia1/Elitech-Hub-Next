import { CONTACT_INFO } from '@/lib/constants/contact';

/** wa.me link to Elitech Hub with an optional pre-filled message. */
export function whatsappLink(message?: string): string {
  return message
    ? `${CONTACT_INFO.WHATSAPP_URL}?text=${encodeURIComponent(message)}`
    : CONTACT_INFO.WHATSAPP_URL;
}

/** Pre-filled opener for a reader coming from a blog post. */
export function blogWhatsAppMessage(title?: string | null): string {
  return title
    ? `Hi Elitech Hub, I just read "${title}" on your blog and I'm interested in learning cybersecurity. Can you tell me how to get started?`
    : `Hi Elitech Hub, I found you through your blog and I'm interested in learning cybersecurity. Can you tell me how to get started?`;
}

/** Pre-filled opener chosen from the page the visitor is on. */
export function pageWhatsAppMessage(pathname: string): string {
  if (pathname.startsWith('/programs') || pathname.startsWith('/apply') || pathname.startsWith('/payment')) {
    return "Hi Elitech Hub, I'm interested in your cybersecurity programs. Can you tell me about the next cohort, fees and payment options?";
  }
  if (pathname.startsWith('/services')) {
    return "Hi Elitech Hub, I'd like to talk about your services for my business.";
  }
  if (pathname.startsWith('/laptops')) {
    return "Hi Elitech Hub, I need help choosing a laptop for learning cybersecurity.";
  }
  if (pathname.startsWith('/blog')) {
    return blogWhatsAppMessage();
  }
  return "Hi Elitech Hub, I'm interested in learning cybersecurity. Can you tell me how to get started?";
}

/**
 * Records a WhatsApp click in the analytics dataLayer (only populated after
 * the visitor accepts analytics in the consent banner).
 */
export function trackWhatsAppClick(source: string) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer?.push({ event: 'whatsapp_click', source, page: window.location.pathname });
}
