import { MetadataRoute } from 'next';

// Private or thin pages. Repeated in every group below: a crawler that matches a
// named group (e.g. GPTBot) ignores the '*' group entirely.
const PRIVATE_PATHS = [
  '/admin/',
  '/admin',
  '/api/',
  '/dashboard/',
  '/thank-you',
  '/verify',
  // Researcher dashboard only; /researcher/[slug] profiles are public.
  '/researcher/profile',
  '/researcher/submissions',
  '/researcher/submit',
  '/researcher/login',
  '/writer/',
  '/before-cybersecurity/dashboard',
  '/before-cybersecurity/account',
  '/before-cybersecurity/report',
  '/before-cybersecurity/roadmap',
  '/before-cybersecurity/guide',
  '/before-cybersecurity/resources',
  '/before-cybersecurity/assessment',
  '/before-cybersecurity/results',
  '/testimonials/collect/',
  '/certificate/',
  // Outbound product/affiliate hops (see src/data/goLinks.ts).
  '/go/',
  // Cloudflare's email-hiding links; always a 404 for crawlers.
  '/cdn-cgi/',
];

const PUBLIC_ALLOW = ['/', '/research/', '/lab/', '/authors/', '/writers/', '/api/research/download'];

const AI_CRAWLERS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'Google-Extended', 'anthropic-ai', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'cohere-ai'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // /api/research/download is the citation_pdf_url on research papers; Google
        // Scholar must be able to fetch it, so it is allowed despite /api/ below.
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_PATHS,
      },
      // AI crawlers: explicitly allowed (ChatGPT, Claude, Perplexity, Gemini answers),
      // with the same private paths blocked.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: PUBLIC_ALLOW, disallow: PRIVATE_PATHS })),
    ],
    sitemap: 'https://www.elitechub.com/sitemap.xml',
  };
}
