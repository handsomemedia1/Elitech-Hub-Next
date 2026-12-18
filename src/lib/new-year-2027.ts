/**
 * 1 January 2027 switch for the evergreen laptop articles.
 *
 * From midnight Nigeria time (WAT, UTC+1) on 1 January 2027:
 * - their titles, SEO titles and descriptions say 2027 instead of 2026;
 * - the premium laptop article moves to an address with no year in it, and
 *   the old address redirects there permanently.
 *
 * The website applies this itself from that minute (pages refresh every 60s).
 * The /api/cron/new-year-2027 job then makes the same change in the database
 * so lists, the sitemap, RSS and links inside other articles follow. Safe to
 * delete this file, the cron job and its vercel.json entry after January 2027.
 */

export const NEW_YEAR_2027_AT = Date.parse('2026-12-31T23:00:00Z'); // 00:00 WAT, 1 Jan 2027

export function isNewYear2027(now: number = Date.now()): boolean {
  return now >= NEW_YEAR_2027_AT;
}

/** Articles whose title, SEO title, description and excerpt switch from 2026 to 2027. */
export const YEAR_ROLLOVER_SLUGS: readonly string[] = [
  'best-premium-laptops-for-learning-cybersecurity-in-2026',
  'what-laptop-do-i-need-to-learn-cybersecurity',
  'best-cybersecurity-laptops-in-nigeria-2026-guide',
  'best-laptops-for-cybersecurity-2026',
  'best-uk-used-laptops-for-cybersecurity-in-nigeria',
  'most-secure-laptops',
];

/** Old address → new address, applied from 1 January 2027. */
export const SLUG_MOVES_2027: Readonly<Record<string, string>> = {
  'best-premium-laptops-for-learning-cybersecurity-in-2026': 'best-premium-laptops-for-learning-cybersecurity',
};

/** The address a request should be redirected to, if any. */
export function movedSlug(slug: string, now: number = Date.now()): string | null {
  return isNewYear2027(now) ? SLUG_MOVES_2027[slug] ?? null : null;
}

/** For a new address, the old one (the database may not have been updated yet). */
export function previousSlug(slug: string, now: number = Date.now()): string | null {
  if (!isNewYear2027(now)) return null;
  const hit = Object.entries(SLUG_MOVES_2027).find(([, to]) => to === slug);
  return hit ? hit[0] : null;
}

/** Replaces 2026 with 2027 in a title or description of a listed article, from 1 January. */
export function rollYear<T extends string | null | undefined>(text: T, slug: string, now: number = Date.now()): T {
  if (!text || !isNewYear2027(now)) return text;
  const original = previousSlug(slug, now) ?? slug;
  if (!YEAR_ROLLOVER_SLUGS.includes(original)) return text;
  return text.replace(/\b2026\b/g, '2027') as T;
}
