'use server';

import { headers } from 'next/headers';
import { createServiceClient } from '@/lib/supabase-server';
import { rateLimit } from '@/lib/rate-limit';
import { sanitizeText, validateEmail } from '@/lib/validators';
import { sendMembershipNotification } from '@/lib/email';

type State = { success: boolean; message: string };

const FAILED = 'We could not receive your application just now. Please try again, or message us on WhatsApp: +234 708 196 8062.';

// Answers with no column of their own in research_membership_applications. They
// are kept, with their labels, in the motivation text shown in Admin > Membership.
const EXTRA_ANSWERS: [field: string, label: string][] = [
  ['country', 'Country'],
  ['department', 'Department'],
  ['specialization', 'Specialization'],
  ['orcid', 'ORCID'],
  ['google_scholar_url', 'Google Scholar'],
  ['linkedin_url', 'LinkedIn'],
  ['website_url', 'Website'],
  ['research_background', 'Research background'],
  ['publications', 'Publications'],
  ['current_projects', 'Current projects'],
  ['contribution', 'What they will contribute'],
  ['expectations', 'What they expect'],
];

export async function submitApplication(_prev: State, formData: FormData): Promise<State> {
  const text = (key: string) => sanitizeText(formData.get(key)).slice(0, 4000);

  const fullName = text('full_name');
  const email = validateEmail(formData.get('email'));
  if (!fullName) return { success: false, message: 'Full name is required.' };
  if (!email.valid) return { success: false, message: email.error ?? 'A valid email is required.' };

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (!rateLimit(`membership:${ip}`, 5, 60 * 60 * 1000).allowed) {
    return { success: false, message: 'Too many applications from this network. Please try again later.' };
  }

  const motivation = [
    text('motivation'),
    ...EXTRA_ANSWERS.map(([field, label]) => (text(field) ? `${label}: ${text(field)}` : '')),
  ].filter(Boolean).join('\n\n');

  let saved = false;
  const supabase = createServiceClient();
  if (supabase) {
    const { error } = await supabase.from('research_membership_applications').insert([{
      full_name: fullName,
      email: email.value,
      professional_title: text('professional_title') || null,
      institution: text('institution') || null,
      research_interests: text('research_interests') || null,
      motivation,
    }]);
    if (error) console.error('[Membership] DB insert error:', error.message);
    saved = !error;
  }

  const notified = await sendMembershipNotification({ name: fullName, email: email.value, details: motivation });
  if (!saved && !notified) return { success: false, message: FAILED };

  return { success: true, message: 'Application submitted successfully.' };
}
