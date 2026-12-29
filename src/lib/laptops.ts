import type { Laptop } from '@/types/laptop';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';
import { getSupabaseServerClient } from '@/lib/supabase';

export const SITE = 'https://www.elitechub.com';

export function laptopPrice(laptop: Pick<Laptop, 'price' | 'currency'>): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: laptop.currency || 'NGN',
    maximumFractionDigits: 0,
  }).format(laptop.price);
}

/** The pictures in the order chosen in the admin, main picture first. */
export function laptopImages(laptop: Laptop): string[] {
  return [...(laptop.laptop_images || [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
    .map((i) => i.image_url);
}

/** schema.org availability. "limited" still means a buyer can get one. */
export function laptopAvailability(status: Laptop['availability']): string {
  const names = { available: 'InStock', limited: 'LimitedAvailability', reserved: 'OutOfStock', sold: 'SoldOut' };
  return `https://schema.org/${names[status] || 'InStock'}`;
}

/** Every laptop shown to the public, newest first, with sold ones last. */
export async function getLaptops(): Promise<Laptop[]> {
  const { data, error } = await getSupabaseServerClient()
    .from('laptops')
    .select('*, laptop_images(*)')
    .eq('published', true)
    .eq('archived', false)
    .order('created_at', { ascending: false });
  // Throwing keeps the last good copy of the page instead of caching an empty shop.
  if (error) throw new Error(`Could not load laptops: ${error.message}`);
  const laptops = (data || []) as Laptop[];
  return laptops.sort((a, b) => Number(a.availability === 'sold') - Number(b.availability === 'sold'));
}

/** How buying works. Confirmed by Elijah, 29 December 2026. */
export const BUYING_TERMS = [
  { title: 'Delivery', text: 'We are in Ibadan and we deliver anywhere in Nigeria. We tell you the delivery cost before you pay.' },
  { title: 'Payment', text: 'You pay in full to get your order. We do not take part payments or instalments.' },
  { title: 'Warranty', text: 'UK-used laptops do not come with a warranty, so ask your questions and check the details before you pay.' },
];

export type LaptopArticle = { slug: string; title: string };

/** Keeps only the articles that are already live, so we never link to a scheduled one. */
export async function liveArticles(articles: LaptopArticle[]): Promise<LaptopArticle[]> {
  const { data } = await getSupabaseServerClient()
    .from('blog_posts')
    .select('slug')
    .in('slug', articles.map((a) => a.slug))
    .or(getPublishedOrDueFilter());
  const live = new Set((data || []).map((p) => p.slug as string));
  return articles.filter((a) => live.has(a.slug));
}

export const LAPTOP_ARTICLES: LaptopArticle[] = [
  { slug: 'laptop-seller-tricks-in-nigeria', title: '8 laptop seller tricks and how to catch them before you pay' },
  { slug: 'new-laptop-checks-powershell', title: 'The checks to run on any new or used laptop' },
  { slug: 'what-laptop-do-i-need-to-learn-cybersecurity', title: 'Laptop requirements for cybersecurity students' },
  { slug: 'how-much-ram-do-i-need-for-cybersecurity', title: 'How much RAM do you need for cybersecurity?' },
  { slug: 'best-uk-used-laptops-for-cybersecurity-in-nigeria', title: 'Best UK-used laptops for cybersecurity in Nigeria' },
  { slug: 'laptop-prices-in-nigeria', title: 'Laptop prices in Nigeria: what each budget gets you' },
  { slug: 'fake-laptop-batteries-in-nigeria', title: 'Fake laptop batteries: is replacing yours worth it?' },
];
