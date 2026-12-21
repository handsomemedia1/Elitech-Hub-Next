/**
 * Shared, server-only "knowledge" about Elitech Hub, generated from the live
 * database. Used by /llms-full.txt and /rss.xml so AI crawlers, feed readers
 * and search engines all see the same up-to-date list of content.
 */
import { readFile } from 'fs/promises';
import path from 'path';
import { getSupabaseServerClient } from '@/lib/supabase';
import { createServiceClient } from '@/lib/supabase-server';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';
import { getNextCohort, getProfessionalStart } from '@/lib/cohort';

export const SITE_URL = 'https://www.elitechub.com';

/**
 * The course and company facts in /llms.txt. The website chatbot, the Telegram
 * assistant and outside AI crawlers all read this one file, so update it there.
 */
let factsCache: string | null = null;
export async function getSiteFacts(): Promise<string> {
  if (factsCache !== null) return factsCache;
  try {
    factsCache = await readFile(path.join(process.cwd(), 'public', 'llms.txt'), 'utf8');
  } catch (e) {
    console.error('[site-knowledge] llms.txt could not be read:', e);
    return '';
  }
  return factsCache;
}

/** The next class date, which is set in the admin settings rather than in /llms.txt. */
export async function getNextClassLine(): Promise<string> {
  const [cohort, professional] = await Promise.all([getNextCohort(), getProfessionalStart()]);
  const sixteen = professional ? ` The next 16-week programme starts on ${professional.longLabel}.` : '';
  return cohort
    ? `The next 6-week class starts on ${cohort.longLabel}${cohort.seats ? ` with ${cohort.seats} seats` : ''}. The next 8-week AI Security and Reverse Engineering class starts on the same day${cohort.aiSecuritySeats ? ` with ${cohort.aiSecuritySeats} seats` : ''}.${sixteen}`
    : `The next 6-week and 8-week class date is not set yet. Ask on WhatsApp: +234 708 196 8062.${sixteen}`;
}

export type KnowledgePost = {
  title: string;
  slug: string;
  excerpt: string | null;
  author: string | null;
  category: string | null;
  published_at: string | null;
  updated_at: string | null;
};

export type KnowledgeLaptop = { name: string; slug: string; price: number | null };

function client() {
  return createServiceClient() || getSupabaseServerClient();
}

export async function getPublishedPosts(limit = 500): Promise<KnowledgePost[]> {
  try {
    const { data, error } = await client()
      .from('blog_posts')
      .select('title, slug, excerpt, author, category, published_at, updated_at')
      .or(getPublishedOrDueFilter())
      .order('published_at', { ascending: false })
      .limit(limit);
    if (error) {
      console.warn('[site-knowledge] blog_posts:', error.message);
      return [];
    }
    return (data || []).filter((p) => p.slug && p.title) as KnowledgePost[];
  } catch (e) {
    console.error('[site-knowledge] blog_posts failed:', e);
    return [];
  }
}

export async function getPublishedLaptops(): Promise<KnowledgeLaptop[]> {
  try {
    const { data, error } = await client()
      .from('laptops')
      .select('name, slug, price')
      .eq('published', true)
      .eq('archived', false);
    if (error) {
      console.warn('[site-knowledge] laptops:', error.message);
      return [];
    }
    return (data || []).filter((l) => l.slug) as KnowledgeLaptop[];
  } catch (e) {
    console.error('[site-knowledge] laptops failed:', e);
    return [];
  }
}

/** Key public pages, with a one-line description each, for AI summaries. */
export const KEY_PAGES: Array<[string, string, string]> = [
  ['/programs', 'Training programmes', 'All cybersecurity training programmes, formats and pricing.'],
  ['/programs/professional', '16-Week Professional Cybersecurity Programme', 'Career programme: 12 weeks of training with labs and mentorship, then 4 weeks of unpaid internship experience.'],
  ['/ai-training', 'AI-Powered Cybersecurity Programme', '4 weeks of live virtual training in security fundamentals, Python, PowerShell, Linux and AI, then 2 weeks of unpaid internship experience.'],
  ['/programs/corporate-training', 'Corporate training', 'Security awareness and custom training for organisations.'],
  ['/consultation', 'Career consultation', 'One-to-one cybersecurity career and transition consultation.'],
  ['/coaching', 'Coaching and mentorship', 'Personalised cybersecurity coaching.'],
  ['/services', 'Services', 'Penetration testing, secure web development, AI chatbots and custom scripts for businesses.'],
  ['/services/penetration-testing', 'Penetration testing', 'Web, network and mobile security assessments in Nigeria.'],
  ['/programs/ethical-hacking', 'Learn ethical hacking', 'How ethical hacking is taught inside the 16-week programme.'],
  ['/cybersecurity-training/lagos', 'Cybersecurity training in Lagos', 'Live online classes for people in Lagos, with fees and a study plan.'],
  ['/cybersecurity-training/abuja', 'Cybersecurity training in Abuja', 'Live online classes for people in Abuja, with every cost.'],
  ['/services/business-website', 'Business website design', 'Prices, examples and when a website builder is enough.'],
  ['/services/online-store', 'Online store design', 'Custom online stores from ₦1,200,000.'],
  ['/services/school-website', 'School website and portal', 'School websites from ₦250,000 and portals from ₦800,000.'],
  ['/services/portfolio-website', 'Portfolio website design', 'Personal portfolio websites from ₦250,000.'],
  ['/services/website-maintenance', 'Website maintenance', 'Monthly maintenance prices and what they cover.'],
  ['/services/web-development', 'Web development', 'Secure, fast business websites and web applications.'],
  ['/services/ai-chatbots', 'AI chatbots', 'Custom AI chatbots and agentic AI applications.'],
  ['/services/custom-scripts', 'Custom scripts', 'Python, PowerShell and Bash automation for organisations.'],
  ['/laptops', 'Laptops for cybersecurity', 'Laptops recommended and sold for cybersecurity and programming students in Nigeria.'],
  ['/before-cybersecurity', 'Before Cybersecurity', 'Readiness assessment and interactive guide for people considering a cybersecurity career.'],
  ['/research', 'Research', 'Research papers and behavioural cybersecurity publications.'],
  ['/blog', 'Blog', 'Articles on cybersecurity, AI security, careers and Nigerian threat landscape.'],
  ['/community', 'Free scam-alert channel', 'Join the free Elitech Hub WhatsApp and Telegram channel for scam alerts, security tips and new guides.'],
  ['/faq', 'FAQ', 'Common questions about programmes, payments and careers.'],
  ['/founder', 'Founder', 'Elijah Adeyeye, founder and lead instructor.'],
  ['/writers', 'Writers', 'Contributing writers and their profiles.'],
  ['/about', 'About', 'Company background, mission and registration details.'],
  ['/contact', 'Contact', 'Email, phone/WhatsApp and contact form.'],
  ['/policies', 'Policies', 'Terms of service, privacy, cookie and refund policies.'],
];

export function isoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value.endsWith('Z') || value.includes('+') ? value : `${value}Z`);
  return isNaN(d.getTime()) ? null : d.toISOString();
}
