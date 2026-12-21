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

const MODELS = [process.env.GEMINI_NEWSLETTER_MODEL || 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

export type Source = { slug: string; title: string; excerpt: string; text: string; published_at: string; thumbnail: string | null };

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
    .select('slug, title, excerpt, content, published_at, thumbnail')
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
    thumbnail: p.thumbnail || null,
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

// ── Email layout (the website's dark navy and Elitech red) ───────────────

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function track(url: string, campaign: string, content: string): string {
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}utm_source=newsletter&utm_medium=email&utm_campaign=${encodeURIComponent(campaign)}&utm_content=${encodeURIComponent(content)}`;
}

function articleUrl(slug: string, campaign: string, content = 'article'): string {
  return track(`${SITE}/blog/${slug}`, campaign, content);
}

function absolute(src: string | null | undefined): string | null {
  if (!src || src.startsWith('data:')) return null;
  return src.startsWith('http') ? src : `${SITE}${src.startsWith('/') ? '' : '/'}${src}`;
}

const C = {
  page: '#0a0c10', card: '#111317', raised: '#161b22', line: '#232a33',
  text: '#cbd5e1', muted: '#94a3b8', white: '#ffffff', red: '#c3151c', redBright: '#ef4444', redDim: '#1d0e10', whatsapp: '#25D366',
};
const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

function paragraphs(text: string, color = C.text): string {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p style="margin:0 0 16px;${FONT}font-size:16px;line-height:1.7;color:${color};">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
}

function button(href: string, label: string, bg: string, color = C.white, border = bg): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:4px 8px 4px 0;"><tr><td bgcolor="${bg}" style="border-radius:8px;border:1px solid ${border};">
<a href="${href}" style="display:inline-block;padding:13px 22px;${FONT}font-size:15px;font-weight:700;color:${color};text-decoration:none;border-radius:8px;">${label}</a></td></tr></table>`;
}

function label(text: string, color = C.redBright): string {
  return `<p style="margin:0 0 10px;${FONT}font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${color};">${text}</p>`;
}

/** Placeholder replaced with each reader's own unsubscribe link when sending. */
export const UNSUBSCRIBE_PLACEHOLDER = '%%UNSUBSCRIBE_URL%%';

export function renderIssue(
  c: IssueContent,
  sources: { slug: string; title: string; thumbnail?: string | null }[],
  campaign: string,
): { html: string; text: string } {
  const src = (slug: string) => sources.find((s) => s.slug === slug);
  const title = (slug: string) => src(slug)?.title || slug;
  const lessonImg = absolute(src(c.lesson_slug)?.thumbnail);

  const more = c.more_reading.map((m) => {
    const img = absolute(src(m.slug)?.thumbnail);
    const href = articleUrl(m.slug, campaign, 'more-reading');
    return `<tr><td style="padding:0 0 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:12px;"><tr>
${img ? `<td width="132" valign="top" style="padding:14px 0 14px 14px;"><a href="${href}"><img src="${img}" width="118" height="78" alt="" style="display:block;width:118px;height:78px;object-fit:cover;border-radius:8px;border:0;"></a></td>` : ''}
<td valign="top" style="padding:14px 16px;">
<a href="${href}" style="${FONT}font-size:16px;font-weight:700;line-height:1.4;color:${C.white};text-decoration:none;">${esc(title(m.slug))}</a>
<p style="margin:6px 0 8px;${FONT}font-size:14px;line-height:1.55;color:${C.muted};">${esc(m.why)}</p>
<a href="${href}" style="${FONT}font-size:14px;font-weight:700;color:${C.redBright};text-decoration:none;">Read it &rarr;</a>
</td></tr></table></td></tr>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${esc(c.subject)}</title>
<style>@media (max-width:620px){.px{padding-left:18px!important;padding-right:18px!important}.h1{font-size:26px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(c.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.page}" style="background:${C.page};"><tr><td align="center" style="padding:20px 10px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">

<!-- Header -->
<tr><td class="px" style="padding:8px 28px 18px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="middle"><a href="${track(SITE, campaign, 'logo')}" style="text-decoration:none;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td bgcolor="#ffffff" style="background:#ffffff;border-radius:10px;padding:3px;"><img src="${SITE}/images/logo.png" width="40" height="40" alt="Elitech Hub" style="display:block;width:40px;height:40px;border:0;border-radius:8px;"></td>
<td style="padding-left:10px;${FONT}font-size:20px;font-weight:800;color:${C.white};">Elitech <span style="color:${C.redBright};">Hub</span></td>
</tr></table></a></td>
<td align="right" valign="middle" style="${FONT}font-size:12px;color:${C.muted};">${esc(NEWSLETTER_NAME)}</td>
</tr></table></td></tr>
<tr><td style="height:3px;line-height:3px;font-size:0;background:${C.red};border-radius:3px;">&nbsp;</td></tr>

<!-- Intro -->
<tr><td class="px" style="padding:30px 28px 8px;">
<h1 class="h1" style="margin:0 0 16px;${FONT}font-size:30px;line-height:1.25;font-weight:800;color:${C.white};">${esc(c.subject)}</h1>
${paragraphs(c.opening)}
</td></tr>

<!-- Lesson -->
<tr><td class="px" style="padding:8px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:14px;overflow:hidden;">
${lessonImg ? `<tr><td><a href="${articleUrl(c.lesson_slug, campaign, 'lesson-image')}"><img src="${lessonImg}" width="600" alt="${esc(title(c.lesson_slug))}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:14px 14px 0 0;"></a></td></tr>` : ''}
<tr><td style="padding:24px 24px 10px;">
${label("This week's lesson")}
<h2 style="margin:0 0 14px;${FONT}font-size:22px;line-height:1.3;font-weight:800;color:${C.white};">${esc(c.lesson_title)}</h2>
${paragraphs(c.lesson)}
${button(articleUrl(c.lesson_slug, campaign, 'lesson-button'), 'Read the full article &rarr;', C.red)}
<div style="height:14px;line-height:14px;">&nbsp;</div>
</td></tr></table></td></tr>

<!-- Try this -->
<tr><td class="px" style="padding:14px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.redDim}" style="background:${C.redDim};border-left:4px solid ${C.red};border-radius:10px;"><tr><td style="padding:18px 20px 4px;">
${label('&#10003;&nbsp; Try this week')}
${paragraphs(c.try_this, C.white)}
</td></tr></table></td></tr>

${more ? `<!-- More reading -->
<tr><td class="px" style="padding:22px 28px 0;">${label('Also new on the blog', C.muted)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${more}</table></td></tr>` : ''}

<!-- Classes -->
<tr><td class="px" style="padding:12px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.raised}" style="background:${C.raised};border:1px solid ${C.line};border-top:3px solid ${C.red};border-radius:14px;"><tr><td style="padding:22px 24px 16px;">
${label('Classes')}
${paragraphs(c.class_note, C.white)}
${button(track(`${SITE}/apply`, campaign, 'apply'), 'Apply now', C.red)}${button('https://wa.me/2347081968062', 'Chat on WhatsApp', C.raised, C.whatsapp, C.whatsapp)}
</td></tr></table></td></tr>

<!-- Sign-off -->
<tr><td class="px" style="padding:22px 28px 8px;">
<p style="margin:0 0 16px;${FONT}font-size:15px;line-height:1.7;color:${C.muted};">Questions? Just reply to this email.</p>
<p style="margin:0;${FONT}font-size:16px;line-height:1.6;color:${C.white};"><strong>${esc(SIGN_OFF[0])}</strong><br><span style="color:${C.muted};">${SIGN_OFF.slice(1).map(esc).join('<br>')}</span></p>
</td></tr>

<!-- Footer -->
<tr><td class="px" style="padding:30px 28px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};"><tr><td align="center" style="padding:20px 0 0;${FONT}font-size:13px;line-height:1.8;color:${C.muted};">
<a href="${track(`${SITE}/blog`, campaign, 'footer')}" style="color:${C.text};text-decoration:none;">Blog</a> &nbsp;·&nbsp;
<a href="${track(`${SITE}/programs`, campaign, 'footer')}" style="color:${C.text};text-decoration:none;">Programs</a> &nbsp;·&nbsp;
<a href="https://whatsapp.com/channel/0029VaPC3IhISTkBgIlKzE06" style="color:${C.text};text-decoration:none;">Free scam alerts on WhatsApp</a><br>
You get this because you joined the newsletter at elitechub.com.<br>
<a href="${UNSUBSCRIBE_PLACEHOLDER}" style="color:${C.muted};text-decoration:underline;">Unsubscribe</a> &nbsp;·&nbsp; <a href="${SITE}/policies" style="color:${C.muted};text-decoration:underline;">Privacy</a>
</td></tr></table></td></tr>

</table></td></tr></table></body></html>`;

  const text = [
    NEWSLETTER_NAME.toUpperCase(), '',
    c.subject, '',
    c.opening, '',
    `THIS WEEK'S LESSON: ${c.lesson_title}`, '',
    c.lesson, '',
    `Read the full article: ${articleUrl(c.lesson_slug, campaign)}`, '',
    'TRY THIS WEEK', c.try_this, '',
    ...(c.more_reading.length ? ['ALSO NEW ON THE BLOG', ...c.more_reading.map((m) => `- ${title(m.slug)}: ${articleUrl(m.slug, campaign)}\n  ${m.why}`), ''] : []),
    'CLASSES', c.class_note, `Apply: ${SITE}/apply`, 'WhatsApp: https://wa.me/2347081968062', '',
    'Questions? Just reply to this email.', '',
    ...SIGN_OFF, '',
    `Unsubscribe: ${UNSUBSCRIBE_PLACEHOLDER}`,
  ].join('\n');

  return { html, text };
}
