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

/** Pre-filled opener from one laptop's page, so we know exactly which laptop the buyer means. */
export function laptopWhatsAppMessage(laptop: { name: string; price: string; slug: string; sold?: boolean }): string {
  const link = `https://www.elitechub.com/laptops/${laptop.slug}`;
  return laptop.sold
    ? `Hi Elitech Hub, I saw the ${laptop.name} on your website but it is sold. Do you have a similar laptop? ${link}`
    : `Hi Elitech Hub, I'm interested in the ${laptop.name} at ${laptop.price}. Is it still available? ${link}`;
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
