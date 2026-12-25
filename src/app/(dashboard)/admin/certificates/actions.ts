'use server';

import { createServiceClient } from '@/lib/supabase-server';
import { getServerUser } from '@/lib/auth';

export async function fetchCertificateCountAction() {
  const user = await getServerUser();
  if (!user || user.role !== 'admin') return { count: 0, error: 'Unauthorized' };

  const supabase = createServiceClient();
  if (!supabase) return { count: 0, error: 'No DB connection' };

  const { count, error } = await supabase
    .from('certificates')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error('Certificate count fetch error:', error);
    return { count: 0, error: error.message };
  }
  
  return { count: count || 0, error: null };
}

export async function saveCertificateAction(data: any, id: string) {
  const user = await getServerUser();
  if (!user || user.role !== 'admin') return { success: false, error: 'Unauthorized' };

  const supabase = createServiceClient();
  if (!supabase) return { success: false, error: 'No DB connection' };

  // Never let two people share an ID: the checker would show the wrong name.
  const { data: taken, error: lookupError } = await supabase
    .from('certificates')
    .select('recipient_name')
    .eq('cert_id', id)
    .limit(1);
  if (lookupError) return { success: false, error: lookupError.message };
  if (taken?.length) {
    return taken[0].recipient_name === data.name
      ? { success: true, error: null }
      : { success: false, error: `The ID ${id} already belongs to someone else. Refresh the page and try again.` };
  }

  const { error } = await supabase.from('certificates').insert([
    {
      cert_id: id,
      cert_type: data.type === 'appreciation' ? 'appreciation' : 'learning',
      recipient_name: data.name,
      course_name: data.role,
      issue_date: data.date,
    },
  ]);

  if (error) {
    console.error('Failed to save to verification DB:', error);
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}
