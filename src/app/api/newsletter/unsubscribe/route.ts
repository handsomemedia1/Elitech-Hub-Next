import { readUnsubscribeLink, unsubscribe } from '@/lib/newsletter/core';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function page(title: string, body: string, status = 200): Response {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Elitech Hub</title></head>
<body style="margin:0;background:#070d1a;color:#e5e7eb;font-family:Arial,Helvetica,sans-serif;">
<main style="max-width:480px;margin:12vh auto;padding:32px 24px;background:#0f172a;border:1px solid #1e293b;border-radius:12px;text-align:center;">
<h1 style="margin:0 0 16px;font-size:22px;color:#fff;">${title}</h1>${body}
<p style="margin:24px 0 0;"><a href="https://www.elitechub.com" style="color:#ff2a55;">Back to elitechub.com</a></p></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

/** The email link opens a confirm page, so link scanners in mail apps can't unsubscribe people. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const e = url.searchParams.get('e');
  const t = url.searchParams.get('t');
  if (!readUnsubscribeLink(e, t)) return page('Link not valid', '<p>This unsubscribe link is broken or was changed. Reply to any newsletter email and I will remove you.</p>', 400);
  return page('Unsubscribe?', `<p style="line-height:1.6;">You will stop getting the Elitech Hub newsletter.</p>
<form method="post" action="/api/newsletter/unsubscribe?e=${encodeURIComponent(e!)}&t=${encodeURIComponent(t!)}"><button type="submit" style="margin-top:8px;padding:12px 24px;border:0;border-radius:8px;background:#c3151c;color:#fff;font-size:16px;cursor:pointer;">Unsubscribe me</button></form>`);
}

/** The button above, and one-click unsubscribe from Gmail and other mail apps (List-Unsubscribe-Post). */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const email = readUnsubscribeLink(url.searchParams.get('e'), url.searchParams.get('t'));
  if (!email) return page('Link not valid', '<p>This unsubscribe link is broken or was changed.</p>', 400);
  try {
    await unsubscribe(email);
  } catch (err) {
    console.error('[newsletter/unsubscribe]', err);
    return page('Something went wrong', '<p>Please try again, or reply to any newsletter email and I will remove you.</p>', 500);
  }
  return page('You’re unsubscribed', '<p style="line-height:1.6;">You won’t get the newsletter any more. You can join again any time on elitechub.com.</p>');
}
