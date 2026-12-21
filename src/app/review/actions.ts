'use server';

import { headers } from 'next/headers';
import { createServiceClient } from '@/lib/supabase-server';
import { rateLimit } from '@/lib/rate-limit';
import { REVIEW_SERVICES } from '@/lib/reviews';
import { emailRegex, phoneRegex } from '@/lib/validators';
import { sendReviewNotification } from '@/lib/email';

const FAILED = 'We could not save your review. Please try again.';

/** Adds https:// when it is missing. Returns null for anything that is not a normal web address. */
function cleanLink(value: string): string | null {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') && !url.username ? url.href : null;
  } catch {
    return null;
  }
}

export async function submitReview(form: FormData): Promise<{ success?: true; error?: string }> {
  const text = (key: string) => String(form.get(key) ?? '').trim();

  // Hidden field that only robots fill in.
  if (text('company_fax')) return { success: true };

  const service = REVIEW_SERVICES.find((s) => s.id === text('service'));
  const before = text('before');
  const after = text('after');
  const rating = Number(text('rating'));
  const name = text('name').replace(/\s+/g, ' ');
  const role = text('role').replace(/\s+/g, ' ');
  const contact = text('contact');
  const link = text('link');

  if (!service) return { error: 'Please choose what we did for you.' };
  if (before.length < 15 || before.length > 600) return { error: 'Please write a little about how things were before.' };
  if (after.length < 30 || after.length > 1000) return { error: 'Please tell us a little more about what changed.' };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Please choose a rating.' };
  if (name.length < 2 || name.length > 100) return { error: 'Please write your name.' };
  if (role.length < 2 || role.length > 120) return { error: 'Please tell us what you do and where.' };
  if (contact.length > 150 || !(emailRegex.test(contact) || phoneRegex.test(contact))) {
    return { error: 'Please write a WhatsApp number or email we can reach you on.' };
  }
  const externalUrl = link ? cleanLink(link.slice(0, 300)) : null;
  if (link && !externalUrl) return { error: 'That link does not look right. Fix it, or leave it empty.' };
  if (form.get('consent') !== 'on') return { error: 'Please tick the box that lets us publish your review.' };

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (!rateLimit(`review:${ip}`, 8, 60 * 60 * 1000).allowed) return { error: 'Too many reviews from this network. Please try again later.' };

  const supabase = createServiceClient();
  if (!supabase) return { error: FAILED };

  const shownName = form.get('firstNameOnly') === 'on' ? name.split(' ')[0] : name;
  const now = new Date().toISOString();

  // Approved testimonials are publicly readable, so the full name and contact
  // go in the private requests table and only the shown name is public.
  const { data: request, error: requestError } = await supabase
    .from('testimonial_collection_requests')
    .insert({ recipient_name: name, recipient_email: contact, relationship_type: service.type, context: service.label, status: 'submitted', submitted_at: now })
    .select('id, token')
    .single();
  if (requestError || !request) {
    console.error('[review] contact:', requestError?.message);
    return { error: FAILED };
  }

  const { data: review, error } = await supabase
    .from('testimonials')
    .insert({
      source: 'first_party',
      author_name: shownName,
      author_role: role,
      quote: `${before}\n\n${after}`,
      rating,
      relationship_type: service.type,
      relationship_context: service.label,
      external_url: externalUrl,
      status: 'pending',
      is_published: false,
      collection_token: request.token,
      consent_to_publish: true,
      consent_to_use_name: true,
      consent_to_use_organization: true,
    })
    .select('id')
    .single();

  if (error || !review) {
    await supabase.from('testimonial_collection_requests').delete().eq('id', request.id);
    // The same words were already sent, for example by pressing the button twice.
    if (error?.code === '23505') return { success: true };
    console.error('[review] save:', error?.message);
    return { error: FAILED };
  }

  await supabase.from('testimonial_collection_requests').update({ testimonial_id: review.id }).eq('id', request.id);
  await sendReviewNotification({ name, service: service.label, rating });
  return { success: true };
}
