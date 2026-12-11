/**
 * PostgREST `.or(...)` filter for blog_posts that are publicly visible right now:
 * either explicitly published (`published = true`) or scheduled with `scheduled_at <= now`.
 */
export function getPublishedOrDueFilter(nowIso = new Date().toISOString()): string {
  return `published.eq.true,and(status.eq.scheduled,scheduled_at.lte.${nowIso})`;
}
