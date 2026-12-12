import { NextResponse, type NextRequest } from 'next/server';
import { GO_LINKS } from '@/data/goLinks';

// /go/<slug> → the product's current destination (official page or affiliate link).
// 302, not cached, so changing a URL in goLinks.ts takes effect on the next deploy.
// noindex keeps these hop pages out of search results.
export async function GET(request: NextRequest, ctx: RouteContext<'/go/[slug]'>) {
  const { slug } = await ctx.params;
  const link = GO_LINKS[slug.toLowerCase()];

  const response = link
    ? NextResponse.redirect(link.url, 302)
    : NextResponse.redirect(new URL('/blog', request.url), 302);

  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
