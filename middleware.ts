/* =============================================================
   Two jobs:
   1. Gate the atelier admin (/admin + the inventory write API) behind
      HTTP Basic Auth. Credentials come from ADMIN_USER / ADMIN_PASSWORD.
      Secure by default: if ADMIN_PASSWORD is not set, the admin is
      blocked entirely (503) rather than left open.
   2. Set x-jinko-lang request header so the root layout can put the
      right <html lang="..."> on the page.
   ============================================================= */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Admin surfaces that must never be public. */
function isProtected(path: string): boolean {
  return (
    path.startsWith('/admin') ||
    path.startsWith('/api/inventory') ||
    path.startsWith('/api/fabrics') ||
    path.startsWith('/api/styles') ||
    path.startsWith('/api/galleries')
  );
}

function check(req: NextRequest): NextResponse | null {
  const pass = process.env.ADMIN_PASSWORD;
  const user = process.env.ADMIN_USER || 'admin';

  // No password configured → keep the admin sealed, with a clear hint.
  if (!pass) {
    return new NextResponse(
      'Admin is not configured. Set ADMIN_USER / ADMIN_PASSWORD to enable it.',
      { status: 503 }
    );
  }

  const header = req.headers.get('authorization') || '';
  // btoa is available in the Edge runtime; ASCII credentials only.
  const expected = 'Basic ' + btoa(`${user}:${pass}`);
  if (header !== expected) {
    return new NextResponse('Authentication required.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="JINKO admin", charset="UTF-8"' },
    });
  }
  return null; // authorised
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (isProtected(path)) {
    const denied = check(req);
    if (denied) return denied;
  }

  const lang = path.startsWith('/en/') || path === '/en' ? 'en' : 'zh-Hant';
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-jinko-lang', lang);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    // Pages + the admin shell (skips static assets and most API routes)
    '/((?!_next/static|_next/image|favicon.ico|assets|api).*)',
    // Admin write APIs must run through the auth gate too
    '/api/inventory/:path*',
    '/api/fabrics/:path*',
    '/api/styles/:path*',
    '/api/galleries/:path*',
  ],
};
