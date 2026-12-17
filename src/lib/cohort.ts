import { getSupabaseServerClient } from '@/lib/supabase';

/**
 * The next start date, shared by the 6-week and 8-week classes. The seats in
 * Admin > Settings are for the 6-week class; AI_SECURITY_SEATS is for the 8-week one.
 *
 * Change it in Admin > Settings. DEFAULT_COHORT is only used while the admin
 * setting is empty, unreadable or already in the past. Once a date has passed,
 * pages stop showing it, so the site never advertises a class that has started.
 */
const DEFAULT_COHORT = { date: 'January 30', year: '2027', seats: '10' };

/** Seats in each 8-week AI Security class. */
export const AI_SECURITY_SEATS = 15;

export type Cohort = {
  /** 2027-01-30, for search engines */
  iso: string;
  /** 30 January 2027 */
  label: string;
  /** Saturday 30 January 2027 */
  longLabel: string;
  seats: number | null;
};

type CohortSetting = { month?: string; year?: string; seats?: string | number } | null | undefined;

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Midnight UTC for "January 30", "30th January" or "Jan 30 2027"; null when there is no exact day. */
function parseStart(text: string, year: string | undefined, today: number): number | null {
  const month = MONTHS.findIndex((m) => new RegExp(`\\b${m.slice(0, 3)}`, 'i').test(text));
  const day = Number(text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\b/i)?.[1]);
  if (month < 0 || !day || day > 31) return null;

  const thisYear = new Date(today).getUTCFullYear();
  const explicit = Number(text.match(/\b(20\d{2})\b/)?.[1]);
  const years = explicit ? [explicit] : [Number(year) || thisYear, thisYear, thisYear + 1];
  for (const y of years) {
    const start = Date.UTC(y, month, day);
    const days = (start - today) / 86400000;
    if (new Date(start).getUTCMonth() === month && days >= 0 && days <= 180) return start;
  }
  return null;
}

/** The upcoming class, or null when no future date is set. */
export function resolveCohort(setting: CohortSetting, now: Date = new Date()): Cohort | null {
  // "Today" in Nigeria (UTC+1).
  const wat = new Date(now.getTime() + 3600000);
  const today = Date.UTC(wat.getUTCFullYear(), wat.getUTCMonth(), wat.getUTCDate());

  let seatsText = setting?.seats;
  let start = setting?.month ? parseStart(setting.month, setting.year, today) : null;
  if (start === null) {
    start = parseStart(DEFAULT_COHORT.date, DEFAULT_COHORT.year, today);
    seatsText = DEFAULT_COHORT.seats;
  }
  if (start === null) return null;

  const date = new Date(start);
  const label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
  const seats = parseInt(String(seatsText ?? ''), 10);
  return { iso: date.toISOString().slice(0, 10), label, longLabel: `${weekday} ${label}`, seats: seats > 0 ? seats : null };
}

export async function getNextCohort(): Promise<Cohort | null> {
  try {
    const { data } = await getSupabaseServerClient()
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', 'elitechub_cohort')
      .maybeSingle();
    return resolveCohort(data?.setting_value);
  } catch {
    return resolveCohort(null);
  }
}
