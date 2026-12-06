import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['vi', 'en'];
const ADMIN_LOGIN_PATH = '/admin/login';

async function guardAdmin(request: NextRequest): Promise<NextResponse> {
  const hasDemoAdmin = process.env.NODE_ENV === 'development' && request.cookies.get('hezb-demo-admin')?.value === '1';
  if (hasDemoAdmin) return NextResponse.next();
  const hasSession = request.cookies.getAll().some(({ name }) => name.startsWith('sb-') && name.includes('-auth-token'));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (hasSession && url && key) {
    let response = NextResponse.next({ request });
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(values) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (!userError && user) {
      const { data, error } = await supabase.rpc('is_admin');
      if (!error && data === true) return response;
    }
  }
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = ADMIN_LOGIN_PATH;
  loginUrl.search = '';
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/admin')) {
    if (pathname === ADMIN_LOGIN_PATH) return NextResponse.next();
    return guardAdmin(request);
  }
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
  matcher: ['/((?!_next/|brand/|favicon[.]svg|.*[.].*).*)'],
};
