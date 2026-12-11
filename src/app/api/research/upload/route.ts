import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { createServiceClient } from '@/lib/supabase-server';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request) {
  const authResult = await requireAuth(request);
  if ('error' in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const researchIdRaw = formData.get('researchId');
    const researchId = typeof researchIdRaw === 'string' && researchIdRaw ? researchIdRaw : null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File must be a PDF under 25 MB.' }, { status: 400 });
    }
    if (researchId && !/^[A-Za-z0-9-]{1,64}$/.test(researchId)) {
      return NextResponse.json({ error: 'Invalid research id' }, { status: 400 });
    }

    const supabaseAdmin = createServiceClient();
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Server config error' }, { status: 500 });
    }

    // Non-admins may only upload revisions to their own submissions.
    const isAdmin = authResult.user.role === 'admin';
    if (!isAdmin) {
      if (!researchId) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
      const { data: research } = await supabaseAdmin
        .from('research')
        .select('submitter_id')
        .eq('id', researchId)
        .single();
      if (!research || research.submitter_id !== authResult.user.id) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Only real PDFs: check the magic bytes, not the client-supplied type or name.
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return NextResponse.json({ error: 'Only PDF files are allowed.' }, { status: 400 });
    }

    const fileName = `${researchId || 'admin'}-v${Date.now()}.pdf`;
    const filePath = 'research/' + fileName;

    const { error: uploadError } = await supabaseAdmin.storage
      .from('research-files')
      .upload(filePath, buffer, {
        contentType: 'application/pdf',
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    return NextResponse.json({ 
      success: true, 
      filePath: filePath 
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
