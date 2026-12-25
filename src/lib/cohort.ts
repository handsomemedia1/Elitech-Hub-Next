import { getSupabaseServerClient } from '@/lib/supabase';

/**
 * Class start dates and seats, set in Admin > Settings > Class Dates.
 *
 * The 6-week and 8-week classes start on the same day. The 16-week programme
 * has its own optional date. Once a date has passed, pages stop showing it, so
 * the site never advertises a class that has already started.
 */
export const CLASS_DATES_KEY = 'elitechub_cohort';

/** Used only until the admin page has been saved once. */
export const DEFAULT_CLASS_DATES: ClassDates = { date: '2027-01-30', seats: 10, aiSecuritySeats: 15, professionalDate: '' };

export type ClassDates = {
  /** YYYY-MM-DD for the 6-week and 8-week classes, or empty when none is planned */
  date: string;
  /** Seats in the 6-week class */
  seats: number;
  /** Seats in the 8-week class */
  aiSecuritySeats: number;
  /** YYYY-MM-DD for the 16-week programme, or empty */
  professionalDate: string;
};

export type ClassStart = {
  /** 2027-01-30, for search engines */
  iso: string;
  /** 30 January 2027 */
  label: string;
  /** Saturday 30 January 2027 */
  longLabel: string;
};

export type Cohort = ClassStart & { seats: number | null; aiSecuritySeats: number | null };

const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

const seatCount = (v: unknown) => Math.min(500, Math.max(0, Math.floor(Number(v)) || 0));

/** The saved setting, cleaned. Settings saved before the date picker existed have no `date`. */
export function readClassDates(setting: unknown): ClassDates {
  const s = (setting ?? {}) as Partial<ClassDates>;
  if (typeof s.date !== 'string') return DEFAULT_CLASS_DATES;
  return {
    date: isIsoDate(s.date) ? s.date : '',
    seats: seatCount(s.seats),
    aiSecuritySeats: seatCount(s.aiSecuritySeats),
    professionalDate: isIsoDate(s.professionalDate) ? s.professionalDate : '',
  };
}

/** The date in words, or null when it is empty or before today in Nigeria (UTC+1). */
export function toClassStart(iso: string, now: Date = new Date()): ClassStart | null {
  const today = new Date(now.getTime() + 3600000).toISOString().slice(0, 10);
  if (!isIsoDate(iso) || iso < today) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  const label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
  return { iso, label, longLabel: `${weekday} ${label}` };
}

async function loadClassDates(): Promise<ClassDates> {
  try {
    const { data } = await getSupabaseServerClient()
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', CLASS_DATES_KEY)
      .maybeSingle();
    return readClassDates(data?.setting_value);
  } catch {
    return DEFAULT_CLASS_DATES;
  }
}

/** The next 6-week and 8-week class, or null when no future date is set. */
export async function getNextCohort(): Promise<Cohort | null> {
  const dates = await loadClassDates();
  const start = toClassStart(dates.date);
  return start && { ...start, seats: dates.seats || null, aiSecuritySeats: dates.aiSecuritySeats || null };
}

/** The next 16-week programme, or null when no future date is set. */
export async function getProfessionalStart(): Promise<ClassStart | null> {
  return toClassStart((await loadClassDates()).professionalDate);
}

/** The planned month of the next 16-week class, shown until an exact date is saved in Admin > Settings. */
const PROFESSIONAL_MONTH = { label: 'around March 2027', until: '2027-04-01' };

/** "15 March 2027" once a date is set, "around March 2027" before that, or null. */
export async function getProfessionalLabel(now: Date = new Date()): Promise<string | null> {
  const start = await getProfessionalStart();
  if (start) return start.label;
  const today = new Date(now.getTime() + 3600000).toISOString().slice(0, 10);
  return today < PROFESSIONAL_MONTH.until ? PROFESSIONAL_MONTH.label : null;
}
