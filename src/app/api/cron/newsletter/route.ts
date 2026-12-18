import { NextResponse } from 'next/server';
import { addDays, isIssueDay, lagosDate } from '@/lib/newsletter/core';
import { runDaily } from '@/lib/newsletter/flow';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/** Daily at 07:00 Nigeria time (vercel.json). See src/lib/newsletter/flow.ts. */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const today = lagosDate();
  try {
    const result = await runDaily(today, addDays(today, 1), isIssueDay);
    return NextResponse.json({ today, result });
  } catch (e) {
    console.error('[cron/newsletter]', e);
    return NextResponse.json({ today, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
