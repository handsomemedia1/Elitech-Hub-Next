/**
 * Writes a newsletter draft with Gemini from the articles published in the
 * last two weeks and the course facts, then has Gemini check the draft
 * against those sources. Nothing here sends email: Elijah approves every
 * issue on Telegram first.
 */
import { generateText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createServiceClient } from '@/lib/supabase-server';
import { getPublishedOrDueFilter } from '@/lib/blog-visibility';
import { getNextClassLine, getSiteFacts } from '@/lib/site-knowledge';
import { NEWSLETTER_NAME, SIGN_OFF, SITE, type IssueContent } from './core';

const MODELS = [process.env.GEMINI_NEWSLETTER_MODEL || 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];

export type Source = { slug: string; title: string; excerpt: string; text: string; published_at: string };

function plain(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|h[1-6]|li|tr|blockquote|figcaption)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&ndash;|&mdash;/g, '-').replace(/&#8358;/g, '₦')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

/** Articles that went live in the last `days` days, newest first. */
export async function getRecentArticles(days = 15, now = new Date()): Promise<Source[]> {
  const supabase = createServiceClient();
  if (!supabase) throw new Error('Supabase service client is not configured');
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  const { data, error } = await supabase
    .from('blog_posts')
    .select('slug, title, excerpt, content, published_at')
    .or(getPublishedOrDueFilter(now.toISOString()))
    .gte('published_at', since)
    .lte('published_at', now.toISOString())
    .order('published_at', { ascending: false })
    .limit(10);
  if (error) throw new Error(`Could not read articles: ${error.message}`);
  return (data || []).map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt || '',
    text: plain(p.content || '').slice(0, 3500),
    published_at: p.published_at,
  }));
}

const VOICE = `You write the ${NEWSLETTER_NAME}, an email newsletter from Elijah Adeyeye, founder and lead instructor of Elitech Hub, a cybersecurity training company in Nigeria. Write as Elijah, in the first person.

How Elijah writes:
- Plain, warm Nigerian English. Short sentences. Simple words a beginner understands. Explain any technical word in passing.
- Direct and honest, like a teacher talking to a student he respects. No hype, no sales pressure.
- Never use these words or phrases: delve, landscape, realm, robust, seamless, leverage, unlock, empower, elevate, game-changer, navigate the, in today's digital age, ever-evolving, cutting-edge, dive in, buckle up, journey (as a metaphor).
- No emojis. At most one exclamation mark in the whole issue. No headings in capitals. No em dashes; use commas or full stops.

Hard rules (breaking one makes the draft unusable):
1. Use ONLY facts, numbers, prices, dates and stories found in the SOURCES and CLASS INFO below. If it isn't there, leave it out.
2. Never invent a personal story, a student, a conversation, a client or something Elijah "saw". You may retell a story that appears in an article, keeping its details exactly.
3. Never name or recommend other training schools, bootcamps or course sellers. Tools and platforms named in the articles are fine.
4. Never promise jobs, salaries or results. Never call Elitech Hub the best or number one.
5. Dates of classes come only from CLASS INFO. Do not mention refunds, discounts or offers.
6. Links: only use article slugs from the SOURCES list.`;

const SHAPE = `Return ONLY a JSON object, no other text, with these string fields:
{
  "subject": "under 60 characters, specific and calm, no clickbait, no ALL CAPS, no emoji",
  "preheader": "under 90 characters, the line shown after the subject in the inbox",
  "opening": "2 or 3 short sentences that greet the reader and say what this issue is about",
  "lesson_title": "short title for the main lesson",
  "lesson": "the main lesson in 2 to 4 short paragraphs separated by a blank line, taken from ONE article. Teach something useful on its own, so a reader who never clicks still learns it",
  "lesson_slug": "slug of the article the lesson comes from",
  "try_this": "one concrete thing to do this week, 1 to 3 sentences",
  "more_reading": [{"slug": "another article slug", "why": "one sentence on who it helps"}],
  "class_note": "1 or 2 calm sentences about the next class using CLASS INFO, inviting replies or a WhatsApp message"
}
more_reading has 1 to 3 items, never the lesson article. The whole issue should take about 3 minutes to read.`;

function sourcesBlock(sources: Source[], classInfo: string, facts: string): string {
  const arts = sources.map((s, i) => `--- ARTICLE ${i + 1}\nslug: ${s.slug}\ntitle: ${s.title}\nsummary: ${s.excerpt}\ntext:\n${s.text}`).join('\n\n');
  return `SOURCES (articles published in the last two weeks):\n${arts}\n\nCLASS INFO:\n${classInfo}\n\nCOURSE FACTS:\n${facts.slice(0, 6000)}`;
}

async function ask(system: string, prompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not configured');
  const google = createGoogleGenerativeAI({ apiKey: key });
  let last: unknown;
  for (const id of MODELS) {
    try {
      const { text } = await generateText({ model: google(id), system, prompt, temperature: 0.6 });
      if (text.trim()) return text;
    } catch (e) {
      last = e;
      console.error(`[newsletter] ${id} failed:`, e);
    }
  }
  throw new Error(`Gemini did not answer: ${last instanceof Error ? last.message : String(last)}`);
}

function parseJson<T>(text: string): T {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('Gemini did not return JSON');
  return JSON.parse(text.slice(start, end + 1)) as T;
}

function validate(c: IssueContent, slugs: Set<string>): string[] {
  const problems: string[] = [];
  for (const k of ['subject', 'preheader', 'opening', 'lesson_title', 'lesson', 'lesson_slug', 'try_this', 'class_note'] as const) {
    if (typeof c[k] !== 'string' || !c[k].trim()) problems.push(`Missing ${k}.`);
  }
  if (c.subject && c.subject.length > 70) problems.push('Subject is longer than 70 characters.');
  if (!slugs.has(c.lesson_slug)) problems.push(`Lesson article "${c.lesson_slug}" is not one of the sources.`);
  c.more_reading = (Array.isArray(c.more_reading) ? c.more_reading : []).filter((m) => m && slugs.has(m.slug) && m.slug !== c.lesson_slug).slice(0, 3);
  const all = [c.subject, c.preheader, c.opening, c.lesson, c.try_this, c.class_note, ...c.more_reading.map((m) => m.why)].join(' ');
  const banned = /\b(delve|landscape|realm|robust|seamless|leverage|unlock|empower|elevate|game-changer|ever-evolving|cutting-edge|buckle up)\b|digital age|—/i;
  const m = all.match(banned);
  if (m) problems.push(`Uses the banned phrase "${m[0]}".`);
  return problems;
}

async function factCheck(content: IssueContent, block: string): Promise<string[]> {
  const out = await ask(
    'You are a strict fact checker for an email newsletter. You only report problems; you never rewrite.',
    `${block}\n\nDRAFT:\n${JSON.stringify(content, null, 2)}\n\nCheck the DRAFT against the SOURCES, CLASS INFO and COURSE FACTS and these rules:\n${VOICE.split('Hard rules')[1]}\n\nList every claim, number, price, date, name or story in the DRAFT that is not supported by the sources, and every broken rule. Ignore style. Return ONLY JSON: {"problems": ["..."]} with an empty list if there are none.`,
  );
  try {
    const { problems } = parseJson<{ problems: string[] }>(out);
    return Array.isArray(problems) ? problems.filter((p) => typeof p === 'string' && p.trim()) : [];
  } catch {
    return ['The fact check could not be read; check the draft yourself.'];
  }
}

/**
 * Writes an issue from the sources. `change` is Elijah's change request for a
 * previous draft. Returns the content and any problems still left after one
 * rewrite (shown to Elijah as warnings).
 */
export async function writeIssue(sources: Source[], opts: { previous?: IssueContent; change?: string } = {}): Promise<{ content: IssueContent; warnings: string[] }> {
  const [classInfo, facts] = await Promise.all([getNextClassLine(), getSiteFacts()]);
  const block = sourcesBlock(sources, classInfo, facts);
  const slugs = new Set(sources.map((s) => s.slug));

  let request = opts.previous && opts.change
    ? `Here is the current draft:\n${JSON.stringify(opts.previous, null, 2)}\n\nElijah asked for this change: "${opts.change}"\nRewrite the draft with that change. Keep everything else that was fine.`
    : 'Write this issue.';
  let content: IssueContent | null = null;
  let problems: string[] = [];

  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await ask(VOICE, `${block}\n\n${request}\n\n${SHAPE}`);
    try {
      content = parseJson<IssueContent>(text);
    } catch {
      problems = ['Gemini returned something that was not JSON.'];
      continue;
    }
    problems = validate(content, slugs);
    if (!problems.length) problems = await factCheck(content, block);
    if (!problems.length) break;
    request = `Here is a draft:\n${JSON.stringify(content, null, 2)}\n\nFix these problems and change nothing else:\n- ${problems.join('\n- ')}`;
  }
  if (!content) throw new Error(problems.join(' ') || 'No draft was written.');
  return { content, warnings: problems };
}

// ── Email layout ──────────────────────────────────────────────────────────

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function articleUrl(slug: string, campaign: string): string {
  return `${SITE}/blog/${slug}?utm_source=newsletter&utm_medium=email&utm_campaign=${encodeURIComponent(campaign)}`;
}

function paragraphs(text: string, style: string): string {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p style="${style}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
}

/** Placeholder replaced with each reader's own unsubscribe link when sending. */
export const UNSUBSCRIBE_PLACEHOLDER = '%%UNSUBSCRIBE_URL%%';

export function renderIssue(c: IssueContent, sources: { slug: string; title: string }[], campaign: string): { html: string; text: string } {
  const title = (slug: string) => sources.find((s) => s.slug === slug)?.title || slug;
  const P = 'margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2933;';
  const H = 'margin:28px 0 12px;font-size:19px;line-height:1.35;color:#111827;font-family:Georgia,serif;';
  const A = 'color:#c3151c;font-weight:bold;text-decoration:underline;';

  const more = c.more_reading.map((m) => `<li style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#1f2933;"><a href="${articleUrl(m.slug, campaign)}" style="${A}">${esc(title(m.slug))}</a><br>${esc(m.why)}</li>`).join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(c.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px;"><tr><td style="padding:32px 28px;font-family:Arial,Helvetica,sans-serif;">
<p style="margin:0 0 24px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#c3151c;font-weight:bold;">${esc(NEWSLETTER_NAME)}</p>
${paragraphs(c.opening, P)}
<h2 style="${H}">${esc(c.lesson_title)}</h2>
${paragraphs(c.lesson, P)}
<p style="${P}"><a href="${articleUrl(c.lesson_slug, campaign)}" style="${A}">Read the full article: ${esc(title(c.lesson_slug))}</a></p>
<h2 style="${H}">Try this week</h2>
${paragraphs(c.try_this, P)}
${more ? `<h2 style="${H}">Also new on the blog</h2><ul style="margin:0 0 16px;padding-left:20px;">${more}</ul>` : ''}
<h2 style="${H}">Classes</h2>
${paragraphs(c.class_note, P)}
<p style="${P}">You can reply to this email or message me on <a href="https://wa.me/2347081968062" style="${A}">WhatsApp</a>.</p>
<p style="margin:28px 0 0;font-size:16px;line-height:1.6;color:#1f2933;">${SIGN_OFF.map(esc).join('<br>')}</p>
</td></tr></table>
<p style="max-width:600px;margin:16px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#6b7280;text-align:center;">You get this because you joined the newsletter at elitechub.com.<br><a href="${UNSUBSCRIBE_PLACEHOLDER}" style="color:#6b7280;">Unsubscribe</a> · <a href="${SITE}/policies" style="color:#6b7280;">Privacy</a></p>
</td></tr></table></body></html>`;

  const text = [
    NEWSLETTER_NAME.toUpperCase(), '',
    c.opening, '',
    c.lesson_title, '',
    c.lesson, '',
    `Read the full article: ${articleUrl(c.lesson_slug, campaign)}`, '',
    'Try this week', c.try_this, '',
    ...(c.more_reading.length ? ['Also new on the blog', ...c.more_reading.map((m) => `- ${title(m.slug)}: ${articleUrl(m.slug, campaign)}\n  ${m.why}`), ''] : []),
    'Classes', c.class_note, '',
    'Reply to this email or message me on WhatsApp: https://wa.me/2347081968062', '',
    ...SIGN_OFF, '',
    `Unsubscribe: ${UNSUBSCRIBE_PLACEHOLDER}`,
  ].join('\n');

  return { html, text };
}
