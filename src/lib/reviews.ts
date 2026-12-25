import { getSupabaseServerClient } from '@/lib/supabase';

/** What a reviewer can say we did for them. The label is saved with the review. */
export const REVIEW_SERVICES = [
  { id: '6-week', label: '6-week AI-Powered Cybersecurity course', type: 'Student' },
  { id: '8-week', label: '8-week AI Security and Reverse Engineering course', type: 'Student' },
  { id: '16-week', label: '16-week Professional Programme', type: 'Student' },
  { id: 'past-class', label: 'An earlier cybersecurity class', type: 'Student' },
  { id: 'mentoring', label: 'Mentoring or career coaching', type: 'Student' },
  { id: 'website', label: 'Website or online store', type: 'Client' },
  { id: 'security', label: 'Security check or consultation', type: 'Client' },
  { id: 'corporate', label: 'Staff training, school visit or workshop', type: 'Client' },
  { id: 'project', label: 'Research or a project we worked on together', type: 'Project Collaborator' },
  { id: 'other', label: 'Something else', type: 'Other' },
] as const;

export type ReviewServiceId = (typeof REVIEW_SERVICES)[number]['id'];

/** In the order they are shown. */
export const COURSE_REVIEWS: ReviewServiceId[] = ['6-week', '8-week', 'past-class', 'mentoring', '16-week'];

/** Shorter reviews than this say too little to help someone decide. They still show on the reviews page. */
export const MIN_LENGTH = 80;

export type Review = {
  id: string;
  author_name: string;
  author_role: string | null;
  organization: string | null;
  quote: string;
  rating: number | null;
  relationship_context: string | null;
  external_url: string | null;
  featured: boolean | null;
};

/** Public columns only. Contact details are never selected here. */
export const REVIEW_COLUMNS =
  'id, author_name, author_role, organization, quote, rating, relationship_context, external_url, featured';

const sameText = (quote: string) => quote.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Leaves out every review whose words also appear under another name. Two
 * people saying exactly the same thing makes all the reviews look made up.
 */
export function withoutCopies<T extends { quote: string }>(reviews: T[]): T[] {
  const counts = new Map<string, number>();
  for (const r of reviews) counts.set(sameText(r.quote), (counts.get(sameText(r.quote)) || 0) + 1);
  return reviews.filter((r) => counts.get(sameText(r.quote)) === 1);
}

/**
 * Approved reviews for the given services, or the featured ones when none are
 * given. They follow the order the services are listed in, so a course page shows
 * its own students first. Within one service, featured reviews come first.
 */
export async function getReviews(services?: readonly ReviewServiceId[], limit = 3): Promise<Review[]> {
  const { data, error } = await getSupabaseServerClient()
    .from('testimonials')
    .select(REVIEW_COLUMNS)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) console.error('[reviews]', error.message);

  const reviews = withoutCopies((data as Review[] | null) || []);
  if (!services) return reviews.filter((r) => r.featured).slice(0, limit);

  const labels: string[] = services.map((id) => REVIEW_SERVICES.find((s) => s.id === id)!.label);
  const place = (r: Review) => labels.indexOf(r.relationship_context || '') * 2 + (r.featured ? 0 : 1);
  return reviews
    .filter((r) => labels.includes(r.relationship_context || '') && (r.featured || r.quote.length >= MIN_LENGTH))
    .sort((a, b) => place(a) - place(b))
    .slice(0, limit);
}
