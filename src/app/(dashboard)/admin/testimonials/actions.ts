'use server';

import { createServiceClient } from '@/lib/supabase-server';
import { revalidatePath } from 'next/cache';
import { getServerUser } from '@/lib/auth';

export type AdminReview = {
  id: string;
  author_name: string;
  author_role: string | null;
  organization: string | null;
  quote: string;
  rating: number | null;
  relationship_context: string | null;
  external_url: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  featured: boolean;
  created_at: string;
  /** Private: only shown in the admin page */
  full_name: string | null;
  contact: string | null;
};

const STATUSES = ['pending', 'approved', 'rejected', 'archived'];

async function adminClient() {
  const user = await getServerUser();
  return user?.role === 'admin' ? createServiceClient() : null;
}

export async function fetchReviewsAction(): Promise<{ reviews: AdminReview[]; error?: string }> {
  const db = await adminClient();
  if (!db) return { reviews: [], error: 'Please sign in again as an admin.' };

  const [reviews, requests] = await Promise.all([
    db.from('testimonials').select('*').order('created_at', { ascending: false }),
    db.from('testimonial_collection_requests').select('token, recipient_name, recipient_email'),
  ]);
  if (reviews.error) return { reviews: [], error: reviews.error.message };
  if (requests.error) console.error('[admin reviews] contacts:', requests.error.message);

  const byToken = new Map((requests.data || []).map((r) => [r.token, r]));
  return {
    reviews: (reviews.data || []).map((t) => {
      const request = byToken.get(t.collection_token);
      return {
        id: t.id,
        author_name: t.author_name,
        author_role: t.author_role,
        organization: t.organization,
        quote: t.quote,
        rating: t.rating,
        relationship_context: t.relationship_context,
        external_url: t.external_url,
        status: t.status || (t.is_published ? 'approved' : 'pending'),
        featured: Boolean(t.featured),
        created_at: t.created_at,
        full_name: request?.recipient_name || null,
        contact: request?.recipient_email || t.email || null,
      };
    }),
  };
}

export async function updateReviewAction(
  id: string,
  change: { status?: string; featured?: boolean },
): Promise<{ success: boolean; error?: string }> {
  const db = await adminClient();
  if (!db) return { success: false, error: 'Please sign in again as an admin.' };

  const update: Record<string, unknown> = {};
  if (change.status !== undefined) {
    if (!STATUSES.includes(change.status)) return { success: false, error: 'Unknown status.' };
    const now = new Date().toISOString();
    update.status = change.status;
    update.is_published = change.status === 'approved';
    update.approved_at = change.status === 'approved' ? now : null;
    update.rejected_at = change.status === 'rejected' ? now : null;
  }
  if (change.featured !== undefined) update.featured = Boolean(change.featured);

  const { error } = await db.from('testimonials').update(update).eq('id', id);
  if (error) return { success: false, error: error.message };

  // Reviews appear on the reviews page, the homepage and many service pages.
  revalidatePath('/', 'layout');
  return { success: true };
}
