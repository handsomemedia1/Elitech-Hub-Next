import HomePage, { type PopularPost } from './HomePage';
import { Metadata } from 'next';
import ReviewStrip from '@/components/ReviewStrip';
import { getNextCohort } from '@/lib/cohort';
import { getSupabaseServerClient } from '@/lib/supabase';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.elitechub.com' }
};

export const revalidate = 3600;

async function getPopularPost(): Promise<PopularPost | null> {
  const { data } = await getSupabaseServerClient()
    .from('blog_posts')
    .select('title, slug, excerpt, category, author, thumbnail, views')
    .or(getPublishedOrDueFilter())
    .order('views', { ascending: false })
    .limit(1);
  return data?.[0] ?? null;
}

export default async function Page() {
  const [cohort, popularPost] = await Promise.all([getNextCohort(), getPopularPost()]);
  return <HomePage cohort={cohort} popularPost={popularPost} reviews={<ReviewStrip title="What our students and clients say" />} />;
}
