'use server';

import { createServiceClient } from '@/lib/supabase-server';
import { getServerUser } from '@/lib/auth';
import { checkInvoice, type Invoice, type InvoiceInput } from '@/lib/invoice';

export type Contact = { name: string; email: string; phone: string; program: string };

const SIGN_IN = 'Please sign in again as an admin.';
const NO_TABLE = 'The invoices table is not set up yet. Run supabase/migrations/013_invoices.sql in the Supabase SQL editor.';

async function adminClient() {
  const user = await getServerUser();
  return user?.role === 'admin' ? createServiceClient() : null;
}

function explain(error: { code?: string; message: string }): string {
  if (error.code === 'PGRST205' || error.code === '42P01') return NO_TABLE;
  console.error('[admin invoices]', error.message);
  return 'That did not work. Please try again.';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toInvoice(row: any): Invoice {
  return {
    id: row.id,
    number: row.number,
    void: Boolean(row.void),
    customer_name: row.customer_name,
    customer_email: row.customer_email || '',
    customer_phone: row.customer_phone || '',
    customer_address: row.customer_address || '',
    items: row.items || [],
    currency: row.currency,
    discount: Number(row.discount),
    amount_paid: Number(row.amount_paid),
    issue_date: row.issue_date,
    due_date: row.due_date || '',
    payment_details: row.payment_details || '',
    notes: row.notes || '',
  };
}

export async function fetchInvoicesAction(): Promise<{ invoices: Invoice[]; contacts: Contact[]; error?: string }> {
  const db = await adminClient();
  if (!db) return { invoices: [], contacts: [], error: SIGN_IN };

  const [invoices, applications] = await Promise.all([
    db.from('invoices').select('*').order('created_at', { ascending: false }).limit(500),
    db.from('applications').select('full_name, email, phone, program_name').order('created_at', { ascending: false }).limit(200),
  ]);
  const contacts = (applications.data || [])
    .filter((a) => a.full_name)
    .map((a) => ({ name: a.full_name, email: a.email || '', phone: a.phone || '', program: a.program_name || '' }));
  if (invoices.error) return { invoices: [], contacts, error: explain(invoices.error) };
  return { invoices: (invoices.data || []).map(toInvoice), contacts };
}

export async function saveInvoiceAction(id: string | null, input: InvoiceInput): Promise<{ invoice?: Invoice; error?: string }> {
  const db = await adminClient();
  if (!db) return { error: SIGN_IN };
  const { data, error } = checkInvoice(input);
  if (!data) return { error };
  const row = { ...data, due_date: data.due_date || null, updated_at: new Date().toISOString() };

  if (id) {
    const res = await db.from('invoices').update(row).eq('id', id).eq('void', false).select().maybeSingle();
    if (res.error) return { error: explain(res.error) };
    return res.data ? { invoice: toInvoice(res.data) } : { error: 'This invoice was cancelled, so it can no longer be changed.' };
  }

  // Numbers run in order within a year: EH-2026-0001. If two are saved at once, the second tries the next number.
  const prefix = `EH-${data.issue_date.slice(0, 4)}-`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const last = await db.from('invoices').select('number').like('number', `${prefix}%`).order('number', { ascending: false }).limit(1).maybeSingle();
    if (last.error) return { error: explain(last.error) };
    const next = Number(last.data?.number.slice(prefix.length) || 0) + 1;
    const res = await db.from('invoices').insert({ ...row, number: prefix + String(next).padStart(4, '0') }).select().single();
    if (!res.error) return { invoice: toInvoice(res.data) };
    if (res.error.code !== '23505') return { error: explain(res.error) };
  }
  return { error: 'That did not save. Please try again.' };
}

/** Cancels an invoice. It stays in the list, so the numbers never have gaps. */
export async function voidInvoiceAction(id: string): Promise<{ success: boolean; error?: string }> {
  const db = await adminClient();
  if (!db) return { success: false, error: SIGN_IN };
  const { error } = await db.from('invoices').update({ void: true, updated_at: new Date().toISOString() }).eq('id', id);
  return error ? { success: false, error: explain(error) } : { success: true };
}
