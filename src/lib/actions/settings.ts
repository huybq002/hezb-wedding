'use server';

import { revalidatePath } from 'next/cache';
import { checkTheme } from '@/lib/contrast';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { settingsSchema, themeSchema } from '@/lib/validators/settings';

export type MutationResult = { ok: true } | { ok: false; message: string };

function revalidateSite() {
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/preview/[slug]', 'page');
  revalidatePath('/admin/theme');
  revalidatePath('/admin/settings');
}

export async function saveTheme(input: unknown, acknowledgedContrast: boolean): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid theme.' };
  const issues = checkTheme(parsed.data);
  if (issues.length > 0 && acknowledgedContrast !== true) {
    return { ok: false, message: `Low contrast (${issues.map((issue) => `${issue.pair} ${issue.ratio.toFixed(2)}:1`).join(', ')}). Tick the acknowledgement to save anyway.` };
  }
  const client = await getServerClient();
  if (client) {
    const { data, error } = await client.from('wedding_settings').upsert({ id: 1, theme: parsed.data }).select('theme').single();
    if (error) return { ok: false, message: error.message };
    const stored = themeSchema.safeParse(data?.theme);
    if (!stored.success || JSON.stringify(stored.data) !== JSON.stringify(parsed.data)) return { ok: false, message: 'Saved appearance could not be verified. Reload and try again.' };
  }
  revalidateSite();
  return { ok: true };
}

export async function saveSettings(input: unknown): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid settings.' };
  const data = parsed.data;
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_settings').upsert({
      id: 1, hero_image_url: data.heroImageUrl, zalo_url: data.zaloUrl, phone: data.phone, show_zalo: data.showZalo, show_phone: data.showPhone,
      hearts_enabled: data.heartsEnabled, envelope_enabled: data.envelopeEnabled, seo_title: data.seoTitle, seo_description: data.seoDescription, copyright: data.copyright,
    });
    if (error) return { ok: false, message: error.message };
  }
  revalidateSite();
  return { ok: true };
}
