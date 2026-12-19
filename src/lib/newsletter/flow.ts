/**
 * The newsletter's steps: draft → Elijah approves on Telegram → send.
 *
 * - Scheduled issues go out every second Tuesday at 07:00 Nigeria time. The
 *   draft is written on the Monday morning before (daily cron).
 * - Elijah can also type /newsletter to the admin bot for a draft now; that
 *   one goes out as soon as he approves it.
 * - Replying to a draft on Telegram asks for a rewrite with that change.
 */
import { Resend } from 'resend';
import { CONTACT_EMAILS } from '@/lib/constants/contact';
import {
  ADMIN_CHAT_ID, NEWSLETTER_NAME, getLatestIssue, getSubscribers, loadIssue, prettyDay, previewUrl,
  saveIssue, sendTime, setLatestIssue, unsubscribeUrl, type Issue,
} from './core';
import { getRecentArticles, renderIssue, writeIssue, UNSUBSCRIBE_PLACEHOLDER } from './writer';

const FROM = process.env.RESEND_FROM_EMAIL || 'Elitech Hub <onboarding@resend.dev>';
const REPLY_TO = process.env.RESEND_REPLY_TO || CONTACT_EMAILS.DIRECT;
const TEST_TO = process.env.ADMIN_EMAIL || CONTACT_EMAILS.DIRECT;

// ── Telegram (always to Elijah's chat) ────────────────────────────────────

async function tg(method: string, body: Record<string, unknown>): Promise<any> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN is not configured');
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

export async function tellElijah(text: string): Promise<void> {
  await tg('sendMessage', { chat_id: ADMIN_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true });
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function when(issue: Issue): string {
  return issue.sendOn ? `${prettyDay(issue.sendOn)} at 7:00am` : 'as soon as you approve it';
}

async function showDraft(issue: Issue, subscribers: number): Promise<void> {
  const c = issue.content;
  const body = [
    `📰 <b>Newsletter draft</b> (goes out ${esc(when(issue))} to ${subscribers} people)`,
    '',
    `<b>Subject:</b> ${esc(c.subject)}`,
    '',
    esc(c.opening),
    '',
    `<b>${esc(c.lesson_title)}</b>`,
    esc(c.lesson),
    '',
    `<b>Try this week:</b> ${esc(c.try_this)}`,
    '',
    `<b>Classes:</b> ${esc(c.class_note)}`,
    '',
    `<a href="${previewUrl(issue.id)}">See the full email</a>`,
    ...(issue.warnings.length ? ['', '⚠️ <b>Check these before approving:</b>', ...issue.warnings.map((w) => `• ${esc(w)}`)] : []),
    '',
    '<i>To change it, reply to this message and say what to change.</i>',
  ].join('\n').slice(0, 4000);

  const msg = await tg('sendMessage', {
    chat_id: ADMIN_CHAT_ID,
    text: body,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: {
      inline_keyboard: [
        [{ text: '✅ Approve', callback_data: `nl_ok:${issue.id}` }, { text: '📧 Email me a test', callback_data: `nl_test:${issue.id}` }],
        [{ text: '⏭ Skip this issue', callback_data: `nl_skip:${issue.id}` }],
      ],
    },
  });
  issue.telegramMessageId = msg.message_id;
  await saveIssue(issue);
  await setLatestIssue(issue.id);
}

// ── Drafts ────────────────────────────────────────────────────────────────

export async function createDraft(sendOn: string | null): Promise<Issue | null> {
  const id = sendOn ? `issue-${sendOn}` : `manual-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`;
  if (sendOn && (await loadIssue(id))) return null; // already drafted

  const sources = await getRecentArticles();
  if (!sources.length) {
    await tellElijah(`📰 No new articles in the last two weeks, so I did not write a newsletter${sendOn ? ` for ${prettyDay(sendOn)}` : ''}.`);
    return null;
  }
  const { content, warnings } = await writeIssue(sources);
  const issue: Issue = {
    id, sendOn, status: 'draft', content, warnings, changes: [],
    sources: sources.map((s) => ({ slug: s.slug, title: s.title, thumbnail: s.thumbnail })),
    createdAt: new Date().toISOString(),
  };
  await saveIssue(issue);
  await showDraft(issue, (await getSubscribers()).length);
  return issue;
}

/** Elijah replied to the latest draft with a change. */
export async function reviseLatest(replyToMessageId: number, change: string): Promise<boolean> {
  const issue = await getLatestIssue();
  if (!issue || issue.telegramMessageId !== replyToMessageId) return false;
  if (issue.status !== 'draft' && issue.status !== 'approved') {
    await tellElijah('That issue has already been sent or skipped, so I can’t change it.');
    return true;
  }
  await tellElijah('✍️ Rewriting with your change…');
  const sources = (await getRecentArticles(30)).filter((s) => issue.sources.some((x) => x.slug === s.slug));
  const { content, warnings } = await writeIssue(sources, { previous: issue.content, change });
  Object.assign(issue, { content, warnings, status: 'draft', approvedAt: undefined });
  issue.changes.push(change);
  await saveIssue(issue);
  await showDraft(issue, (await getSubscribers()).length);
  return true;
}

// ── Buttons ───────────────────────────────────────────────────────────────

export async function approve(id: string): Promise<string> {
  const issue = await loadIssue(id);
  if (!issue) return 'I can’t find that issue.';
  if (issue.status === 'sent' || issue.status === 'sending') return 'That issue was already sent.';
  if (issue.status === 'skipped') return 'That issue was skipped.';
  issue.status = 'approved';
  issue.approvedAt = new Date().toISOString();
  await saveIssue(issue);
  if (issue.sendOn && Date.now() < sendTime(issue.sendOn)) {
    return `Approved. It goes out ${when(issue)}.`;
  }
  const result = await sendIssue(issue);
  return result;
}

export async function skip(id: string): Promise<string> {
  const issue = await loadIssue(id);
  if (!issue) return 'I can’t find that issue.';
  if (issue.status === 'sent' || issue.status === 'sending') return 'That issue was already sent.';
  issue.status = 'skipped';
  await saveIssue(issue);
  return 'Skipped. Nothing will be sent.';
}

function resend(): Resend {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendTest(id: string): Promise<string> {
  const issue = await loadIssue(id);
  if (!issue) return 'I can’t find that issue.';
  const { html, text } = renderIssue(issue.content, issue.sources, issue.id);
  const u = unsubscribeUrl(TEST_TO);
  const { error } = await resend().emails.send({
    from: FROM, to: [TEST_TO], replyTo: REPLY_TO,
    subject: `[TEST] ${issue.content.subject}`,
    html: html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, u),
    text: text.replaceAll(UNSUBSCRIBE_PLACEHOLDER, u),
  });
  return error ? `Test email failed: ${error.message}` : `Test sent to ${TEST_TO}.`;
}

// ── Sending ───────────────────────────────────────────────────────────────

export async function sendIssue(issue: Issue): Promise<string> {
  if (issue.status !== 'approved') return 'Only an approved issue can be sent.';
  issue.status = 'sending';
  await saveIssue(issue);

  const people = await getSubscribers();
  const { html, text } = renderIssue(issue.content, issue.sources, issue.id);
  const client = resend();
  let sent = 0;
  const failed: string[] = [];

  // Batches of up to 100, each email with its reader's own unsubscribe link.
  for (let i = 0; i < people.length; i += 100) {
    const chunk = people.slice(i, i + 100);
    const { data, error } = await client.batch.send(chunk.map((to) => {
      const u = unsubscribeUrl(to);
      return {
        from: FROM, to: [to], replyTo: REPLY_TO,
        subject: issue.content.subject,
        html: html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, u),
        text: text.replaceAll(UNSUBSCRIBE_PLACEHOLDER, u),
        headers: { 'List-Unsubscribe': `<${u}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      };
    }));
    if (error) failed.push(...chunk.map((e) => `${e}: ${error.message}`));
    else sent += data?.data?.length ?? chunk.length;
  }

  issue.status = sent ? 'sent' : 'approved';
  issue.sentAt = new Date().toISOString();
  issue.sentCount = sent;
  issue.failed = failed;
  await saveIssue(issue);

  const line = `📬 <b>${esc(NEWSLETTER_NAME)}</b> sent to ${sent} of ${people.length} people.${failed.length ? `\n⚠️ ${failed.length} failed: ${esc(failed[0])}` : ''}`;
  await tellElijah(line).catch(() => undefined);
  return `Sent to ${sent} of ${people.length} people.`;
}

/** Daily job: Monday drafts for Tuesday's issue; Tuesday sends it if approved. */
export async function runDaily(today: string, tomorrow: string, isIssueDay: (d: string) => boolean): Promise<string> {
  const notes: string[] = [];
  if (isIssueDay(tomorrow)) {
    const made = await createDraft(tomorrow);
    notes.push(made ? `drafted ${made.id}` : `no draft for ${tomorrow}`);
  }
  if (isIssueDay(today)) {
    const issue = await loadIssue(`issue-${today}`);
    if (issue?.status === 'approved') notes.push(await sendIssue(issue));
    else if (issue?.status === 'draft') {
      await tellElijah(`📰 Today's newsletter is still waiting for your approval. It goes out as soon as you tap Approve.`);
      issue.sendOn = null; // send on approval from now on
      await saveIssue(issue);
      notes.push('waiting for approval');
    }
  }
  return notes.join('; ') || 'nothing to do';
}
