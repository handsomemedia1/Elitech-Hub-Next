/**
 * Newsletter: subscribers, unsubscribe links and stored issues.
 *
 * Subscribers are rows in `leads` with segment "newsletter" (the website
 * pop-up, footer form and the newsletter tick box on the apply and contact
 * forms). Unsubscribing sets the segment to "newsletter_unsubscribed", so no
 * database change was needed. Issues (drafts and sent copies) are JSON files
 * in the private Supabase Storage bucket "newsletter".
 */
import crypto from 'crypto';
import { createServiceClient } from '@/lib/supabase-server';

export const NEWSLETTER_NAME = 'The Elitech Hub Letter';
export const SIGN_OFF = ['Elijah,', 'The lead Instructor and cybersecurity researcher', 'Elitech Hub'];
export const SITE = 'https://www.elitechub.com';
/** Elijah's Telegram chat with @ElitechHub_adminbot. */
export const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '1141577136';

export const SUBSCRIBED = 'newsletter';
export const UNSUBSCRIBED = 'newsletter_unsubscribed';
const BUCKET = 'newsletter';

function db() {
  const client = createServiceClient();
  if (!client) throw new Error('Supabase service client is not configured');
  return client;
}

function secret(): string {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET is not configured');
  return s;
}

function sign(kind: string, value: string): string {
  return crypto.createHmac('sha256', secret()).update(`${kind}:${value}`).digest('hex').slice(0, 32);
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ── Unsubscribe and preview links ─────────────────────────────────────────

export function unsubscribeUrl(email: string): string {
  const e = Buffer.from(email.trim().toLowerCase()).toString('base64url');
  return `${SITE}/api/newsletter/unsubscribe?e=${e}&t=${sign('unsubscribe', email.trim().toLowerCase())}`;
}

/** The email address in a signed unsubscribe link, or null if the link was altered. */
export function readUnsubscribeLink(e: string | null, t: string | null): string | null {
  if (!e || !t) return null;
  let email: string;
  try {
    email = Buffer.from(e, 'base64url').toString('utf8').trim().toLowerCase();
  } catch {
    return null;
  }
  return email.includes('@') && safeEqual(sign('unsubscribe', email), t) ? email : null;
}

export function previewUrl(issueId: string): string {
  return `${SITE}/api/newsletter/preview?id=${encodeURIComponent(issueId)}&t=${sign('preview', issueId)}`;
}

export function checkPreviewToken(issueId: string, t: string | null): boolean {
  return !!t && safeEqual(sign('preview', issueId), t);
}

// ── Subscribers ───────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function getSubscribers(): Promise<string[]> {
  const { data, error } = await db().from('leads').select('email').eq('segment', SUBSCRIBED);
  if (error) throw new Error(`Could not read subscribers: ${error.message}`);
  const seen = new Set<string>();
  for (const row of data || []) {
    const email = String(row.email || '').trim().toLowerCase();
    if (EMAIL_RE.test(email)) seen.add(email);
  }
  return [...seen];
}

/**
 * Adds someone who asked for the newsletter. An earlier lead row (or an
 * earlier unsubscribe) is switched to "newsletter", since they asked again.
 * Returns false if they were already subscribed.
 */
export async function addSubscriber(email: string, opts: { whatsapp?: string | null; source: string }): Promise<boolean> {
  const clean = email.trim().toLowerCase();
  if (!EMAIL_RE.test(clean)) return false;
  const supabase = db();
  const { data: rows } = await supabase.from('leads').select('id, segment').ilike('email', clean);
  if (rows && rows.length) {
    if (rows.some((r) => r.segment === SUBSCRIBED)) return false;
    await supabase.from('leads').update({ segment: SUBSCRIBED, source_page: opts.source }).eq('id', rows[0].id);
    return true;
  }
  const { error } = await supabase.from('leads').insert([{
    email: clean,
    whatsapp: opts.whatsapp || null,
    segment: SUBSCRIBED,
    source_page: opts.source,
    created_at: new Date().toISOString(),
  }]);
  if (error) throw new Error(`Could not add subscriber: ${error.message}`);
  return true;
}

export async function unsubscribe(email: string): Promise<void> {
  const { error } = await db().from('leads').update({ segment: UNSUBSCRIBED }).ilike('email', email.trim().toLowerCase()).eq('segment', SUBSCRIBED);
  if (error) throw new Error(`Could not unsubscribe: ${error.message}`);
}

// ── Issues ────────────────────────────────────────────────────────────────

export type IssueStatus = 'draft' | 'approved' | 'sending' | 'sent' | 'skipped';

export type IssueContent = {
  subject: string;
  preheader: string;
  opening: string;
  lesson_title: string;
  lesson: string;
  lesson_slug: string;
  try_this: string;
  more_reading: { slug: string; why: string }[];
  class_note: string;
};

export type Issue = {
  id: string;
  /** Tuesday the issue goes out (YYYY-MM-DD, Nigeria time); null for a by-hand issue sent when approved. */
  sendOn: string | null;
  status: IssueStatus;
  content: IssueContent;
  sources: { slug: string; title: string; thumbnail?: string | null }[];
  warnings: string[];
  changes: string[];
  createdAt: string;
  approvedAt?: string;
  sentAt?: string;
  sentCount?: number;
  failed?: string[];
  telegramMessageId?: number;
};

async function ensureBucket(): Promise<void> {
  const storage = db().storage;
  const { error } = await storage.getBucket(BUCKET);
  if (error) {
    const { error: e } = await storage.createBucket(BUCKET, { public: false });
    if (e && !/already exists/i.test(e.message)) throw new Error(`Could not create storage bucket: ${e.message}`);
  }
}

export async function saveIssue(issue: Issue): Promise<void> {
  await ensureBucket();
  const body = new Blob([JSON.stringify(issue, null, 2)], { type: 'application/json' });
  const { error } = await db().storage.from(BUCKET).upload(`issues/${issue.id}.json`, body, { upsert: true, contentType: 'application/json' });
  if (error) throw new Error(`Could not save issue ${issue.id}: ${error.message}`);
}

export async function loadIssue(id: string): Promise<Issue | null> {
  if (!/^[\w-]+$/.test(id)) return null;
  const { data, error } = await db().storage.from(BUCKET).download(`issues/${id}.json`);
  if (error || !data) return null;
  return JSON.parse(await data.text()) as Issue;
}

/** The newest issue the admin bot asked Elijah about (replies to it are change requests). */
export async function setLatestIssue(id: string): Promise<void> {
  await ensureBucket();
  const { error } = await db().storage.from(BUCKET).upload('latest.json', new Blob([JSON.stringify({ id })], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
  if (error) throw new Error(`Could not save latest issue: ${error.message}`);
}

export async function getLatestIssue(): Promise<Issue | null> {
  const { data } = await db().storage.from(BUCKET).download('latest.json');
  if (!data) return null;
  const { id } = JSON.parse(await data.text()) as { id: string };
  return loadIssue(id);
}

// ── Dates (Nigeria time, UTC+1, no daylight saving) ───────────────────────

/** First scheduled issue; then every 14 days. */
export const FIRST_ISSUE = '2027-01-05';

export function lagosDate(now: Date = new Date()): string {
  return new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
}

export function isIssueDay(day: string): boolean {
  const diff = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${FIRST_ISSUE}T00:00:00Z`)) / 86400000);
  return diff >= 0 && diff % 14 === 0;
}

/** 07:00 Nigeria time on the issue's send day. */
export function sendTime(day: string): number {
  return Date.parse(`${day}T06:00:00Z`);
}

export function prettyDay(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}
