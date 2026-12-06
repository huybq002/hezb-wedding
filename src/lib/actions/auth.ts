'use server';

import { cookies } from 'next/headers';
import { checkRateLimit } from '@/lib/rate-limit';
import { getServerClient } from '@/lib/supabase/server';

export type AuthResult = { ok: true } | { ok: false; message: string };

export async function loginAdmin(email: string, password: string): Promise<AuthResult> {
  if (!(await checkRateLimit('login'))) return { ok: false, message: 'Too many attempts. Please wait a minute and try again.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, message: 'Invalid email or password.' };
    // Signing in is not enough: the account must also exist in public.admins.
    const { data, error: adminError } = await client.rpc('is_admin');
    if (adminError) {
      await client.auth.signOut();
      return { ok: false, message: 'Signed in, but the admin check failed. Apply the Supabase migrations (is_admin function) and try again.' };
    }
    if (data !== true) {
      await client.auth.signOut();
      return { ok: false, message: 'This account is not an administrator. Add its user id to public.admins in Supabase.' };
    }
    return { ok: true };
  }
  if (process.env.NODE_ENV !== 'development') return { ok: false, message: 'Admin authentication is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.' };
  const expectedEmail = process.env.HEZB_DEMO_ADMIN_EMAIL ?? 'demo@hezb.local';
  const expectedPassword = process.env.HEZB_DEMO_ADMIN_PASSWORD ?? 'demo';
  if (email === expectedEmail && password === expectedPassword) {
    (await cookies()).set('hezb-demo-admin', '1', { httpOnly: true, sameSite: 'lax', secure: false, path: '/' });
    return { ok: true };
  }
  return { ok: false, message: 'Invalid demo credentials.' };
}

export async function logoutAdmin(): Promise<void> {
  const client = await getServerClient();
  if (client) await client.auth.signOut();
  (await cookies()).delete('hezb-demo-admin');
}
