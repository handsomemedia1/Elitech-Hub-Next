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

export const COURSE_REVIEWS: ReviewServiceId[] = ['6-week', '8-week', '16-week', 'past-class', 'mentoring'];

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

/** Approved reviews for the given services, or the featured ones when none are given. */
export async function getReviews(services?: readonly ReviewServiceId[], limit = 3): Promise<Review[]> {
  let query = getSupabaseServerClient().from('testimonials').select(REVIEW_COLUMNS).eq('status', 'approved');
  if (services) {
    const labels = REVIEW_SERVICES.filter((s) => services.includes(s.id)).map((s) => s.label);
    query = query.in('relationship_context', labels);
  } else {
    query = query.eq('featured', true);
  }
  const { data, error } = await query
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) console.error('[reviews]', error.message);
  return (data as Review[] | null) || [];
}
