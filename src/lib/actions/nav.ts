'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { navLinkSchema } from '@/lib/validators/settings';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

const idSchema = z.string().uuid();

function revalidateSite() {
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/admin/navigation');
}

export async function saveNavLink(input: unknown, id?: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = navLinkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid link.' };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: 'Invalid link id.' };
  const client = await getServerClient();
  if (client) {
    const data = parsed.data;
    const row = { grp: data.group, label: data.label, href: data.href, sort_order: data.sortOrder, enabled: data.enabled };
    const { error } = id ? await client.from('wedding_nav_links').update(row).eq('id', id) : await client.from('wedding_nav_links').insert(row);
    if (error) return { ok: false, message: error.message };
  }
  revalidateSite();
  return { ok: true };
}

export async function deleteNavLink(id: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success) return { ok: false, message: 'Invalid link id.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_nav_links').delete().eq('id', id);
    if (error) return { ok: false, message: error.message };
  }
  revalidateSite();
  return { ok: true };
}

export async function reorderNavLink(id: string, direction: 'up' | 'down'): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success || (direction !== 'up' && direction !== 'down')) return { ok: false, message: 'Invalid move.' };
  const client = await getServerClient();
  if (client) {
    const { data: current, error: currentError } = await client.from('wedding_nav_links').select('grp').eq('id', id).maybeSingle();
    if (currentError || !current) return { ok: false, message: currentError?.message ?? 'Link not found.' };
    const { data, error } = await client.from('wedding_nav_links').select('id').eq('grp', (current as { grp: string }).grp).order('sort_order');
    if (error || !data) return { ok: false, message: error?.message ?? 'Unable to read links.' };
    const ids = (data as { id: string }[]).map((row) => row.id);
    const index = ids.indexOf(id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      const { error: updateError } = await client.from('wedding_nav_links').update({ sort_order: (position + 1) * 10 }).eq('id', ids[position]);
      if (updateError) return { ok: false, message: updateError.message };
    }
  }
  revalidateSite();
  return { ok: true };
}
