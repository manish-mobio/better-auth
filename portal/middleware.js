import { NextResponse } from 'next/server';

const protectedPaths = ['/dashboard'];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (!protectedPaths.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const sessionUrl = new URL('/api/auth/get-session', req.nextUrl.origin);

  const cookie = req.headers.get('cookie') ?? '';
  const resp = await fetch(sessionUrl, {
    headers: { cookie },
    credentials: 'include',
  });

  const json = await resp.json().catch(() => null);
  const hasSession = !!json;

  if (!hasSession) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
