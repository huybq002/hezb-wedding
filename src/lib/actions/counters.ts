'use server';

import { checkRateLimit } from '@/lib/rate-limit';
import { getPublicClient } from '@/lib/supabase/public';

const slugPattern = /^[a-z0-9-]{1,80}$/;

/** Low-trust counters: every failure is swallowed so the page never breaks. */
export async function trackView(slug: string): Promise<void> {
  try {
    if (typeof slug !== 'string' || !slugPattern.test(slug)) return;
    if (!(await checkRateLimit('view'))) return;
    await getPublicClient()?.rpc('wedding_track_view', { p_slug: slug });
  } catch { /* silent */ }
}

export async function toggleLike(slug: string, delta: -1 | 1): Promise<void> {
  try {
    if (typeof slug !== 'string' || !slugPattern.test(slug) || (delta !== 1 && delta !== -1)) return;
    if (!(await checkRateLimit('like'))) return;
    await getPublicClient()?.rpc('wedding_toggle_like', { p_slug: slug, p_delta: delta });
  } catch { /* silent */ }
}
