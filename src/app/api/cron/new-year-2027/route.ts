import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { isNewYear2027, YEAR_ROLLOVER_SLUGS, SLUG_MOVES_2027 } from '@/lib/new-year-2027';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Daily Vercel cron (see vercel.json). Does nothing before midnight WAT on
 * 1 January 2027. From then it updates the database once: 2026 → 2027 in the
 * listed articles' titles and excerpts, the premium laptop article's address,
 * and links to its old address inside other articles. Running it again
 * changes nothing, so a missed or repeated run is harmless.
 */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isNewYear2027()) return NextResponse.json({ skipped: 'before 1 January 2027' });

  const supabase = createServiceClient();
  if (!supabase) return NextResponse.json({ error: 'DB unavailable' }, { status: 500 });

  const done: string[] = [];
  const errors: string[] = [];
  const roll = (s: string | null) => (s ? s.replace(/\b2026\b/g, '2027') : s);

  // 1. Titles and excerpts.
  for (const oldSlug of YEAR_ROLLOVER_SLUGS) {
    const slugs = [oldSlug, SLUG_MOVES_2027[oldSlug]].filter(Boolean) as string[];
    const { data: rows, error } = await supabase.from('blog_posts').select('id, slug, title, excerpt').in('slug', slugs);
    if (error) { errors.push(`${oldSlug}: ${error.message}`); continue; }
    for (const row of rows || []) {
      const title = roll(row.title);
      const excerpt = roll(row.excerpt);
      if (title === row.title && excerpt === row.excerpt) continue;
      const { error: e } = await supabase.from('blog_posts').update({ title, excerpt }).eq('id', row.id);
      if (e) errors.push(`${row.slug}: ${e.message}`); else done.push(`title: ${row.slug}`);
    }
  }

  // 2. Address moves, then links in other articles.
  for (const [from, to] of Object.entries(SLUG_MOVES_2027)) {
    const { data: existing } = await supabase.from('blog_posts').select('id').eq('slug', to).maybeSingle();
    if (!existing) {
      const { error } = await supabase.from('blog_posts').update({ slug: to }).eq('slug', from);
      if (error) errors.push(`move ${from}: ${error.message}`); else done.push(`moved: ${from} -> ${to}`);
    }
    const oldPath = `/blog/${from}`;
    const { data: linking, error: le } = await supabase.from('blog_posts').select('id, slug, content').ilike('content', `%${oldPath}%`);
    if (le) { errors.push(`links ${from}: ${le.message}`); continue; }
    for (const row of linking || []) {
      // Exact path only: "/blog/<from>" followed by a quote, #, ?, / or ).
      const content = (row.content as string).replace(new RegExp(`/blog/${from}(?=["'#?/)\\s])`, 'g'), `/blog/${to}`);
      if (content === row.content) continue;
      const { error } = await supabase.from('blog_posts').update({ content }).eq('id', row.id);
      if (error) errors.push(`link in ${row.slug}: ${error.message}`); else done.push(`link fixed: ${row.slug}`);
    }
  }

  if (errors.length) console.error('[new-year-2027]', errors);
  return NextResponse.json({ done, errors }, { status: errors.length ? 500 : 200 });
}
