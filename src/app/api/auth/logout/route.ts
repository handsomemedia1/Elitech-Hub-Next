import { NextResponse } from 'next/server';

/** POST /api/auth/logout: the login cookies are httpOnly, so only the server can clear them. */
export async function POST() {
  const response = NextResponse.json({ success: true });
  for (const name of ['elitech_token', 'elitech_writer_token']) {
    response.cookies.set(name, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 0, path: '/' });
  }
  return response;
}
