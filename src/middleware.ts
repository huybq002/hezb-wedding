import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['vi', 'en'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/vi';
    return NextResponse.redirect(url);
  }
  const first = pathname.split('/')[1] ?? '';
  const headers = new Headers(request.headers);
  headers.set('x-hezb-locale', LOCALES.includes(first) ? first : 'vi');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!_next/|brand/|favicon\\.svg|.*\\..*).*)'],
};
