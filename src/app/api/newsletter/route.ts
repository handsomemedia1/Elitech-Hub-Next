/**
 * POST /api/newsletter
 * Newsletter subscription — writes to leads table matching old leads.js
 */
export const runtime = 'nodejs';


import { NextResponse } from 'next/server';
import { addSubscriber } from '@/lib/newsletter/core';
import { validateEmail } from '@/lib/validators';
import { sendNewsletterWelcome } from '@/lib/email';
import { newsletterLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  // ── Rate limiting ──────────────────────────────────────────────
  const ip = getClientIp(request);
  const limit = newsletterLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // ── Parse & validate ───────────────────────────────────────────
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const emailResult = validateEmail(body.email);
  if (!emailResult.valid) {
    return NextResponse.json({ error: emailResult.error }, { status: 400 });
  }

  // ── Add to the list (also re-subscribes someone who left earlier) ──
  let alreadySubscribed = false;
  try {
    const source = typeof body.source === 'string' ? body.source.slice(0, 100) : 'footer';
    const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.slice(0, 30) : null;
    alreadySubscribed = !(await addSubscriber(emailResult.value, { whatsapp, source }));
  } catch (e) {
    console.error('[Newsletter] could not add subscriber:', e);
    return NextResponse.json({ error: 'We could not add you just now. Please try again.' }, { status: 502 });
  }

  // ── Send welcome email only for new subscribers ────────────────
  if (!alreadySubscribed) {
    await sendNewsletterWelcome({ to: emailResult.value });
  }

  return NextResponse.json({
    success: true,
    message: alreadySubscribed
      ? "You're already subscribed!"
      : "Successfully subscribed! Check your inbox.",
  });
}
