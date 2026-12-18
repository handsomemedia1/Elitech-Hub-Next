import { checkPreviewToken, loadIssue } from '@/lib/newsletter/core';
import { renderIssue, UNSUBSCRIBE_PLACEHOLDER } from '@/lib/newsletter/writer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The full email, for the link in Elijah's Telegram draft. Signed, so only that link works. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  if (!checkPreviewToken(id, url.searchParams.get('t'))) return new Response('Not found', { status: 404 });
  const issue = await loadIssue(id);
  if (!issue) return new Response('Not found', { status: 404 });
  const { html } = renderIssue(issue.content, issue.sources, issue.id);
  return new Response(html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, '#'), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}
