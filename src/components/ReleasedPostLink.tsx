import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { getSupabaseServerClient } from '@/lib/supabase';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';

/**
 * A link to an article that only shows once the article is live, so pages can
 * point at scheduled posts without sending visitors to a "not found" page.
 * The page using it needs `export const revalidate` to pick up the release.
 */
export default async function ReleasedPostLink({ slug, style, children }: { slug: string; style?: CSSProperties; children: ReactNode }) {
  const { data } = await getSupabaseServerClient()
    .from('blog_posts')
    .select('slug')
    .eq('slug', slug)
    .or(getPublishedOrDueFilter())
    .maybeSingle();

  if (!data) return null;
  return <Link href={`/blog/${slug}`} style={style}>{children}</Link>;
}
