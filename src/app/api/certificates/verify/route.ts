/** GET /api/certificates/verify?id=... : looks up one certificate by the ID printed on it. */
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { getClientIp, verifyLimit } from '@/lib/rate-limit';

export async function GET(request: Request) {
  if (!verifyLimit(getClientIp(request)).allowed) {
    return NextResponse.json({ error: 'Too many checks. Please wait a few minutes.' }, { status: 429 });
  }

  const id = new URL(request.url).searchParams.get('id')?.trim().toUpperCase();
  if (!id || !/^[A-Z0-9-]{3,100}$/.test(id)) {
    return NextResponse.json({ certificate: null }, { status: 404 });
  }

  const supabase = createServiceClient();
  const { data, error } = supabase
    ? await supabase
        .from('certificates')
        .select('cert_id, recipient_name, course_name, issue_date')
        .eq('cert_id', id)
        .limit(1)
    : { data: null, error: { message: 'No database connection' } };

  // A lookup that failed is not the same as a certificate that does not exist.
  if (error) {
    console.error('[certificates/verify]', error.message);
    return NextResponse.json({ error: 'The check is not working right now.' }, { status: 503 });
  }
  if (!data?.length) return NextResponse.json({ certificate: null }, { status: 404 });
  return NextResponse.json({ certificate: data[0] });
}
