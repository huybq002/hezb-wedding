'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { sectionSchema } from '@/lib/validators/settings';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

const idSchema = z.string().uuid();

function revalidateSite() {
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/admin/content');
}

export async function saveSection(input: unknown, id?: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = sectionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid section.' };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: 'Invalid section id.' };
  const client = await getServerClient();
  if (client) {
    const data = parsed.data;
    const row = { key: data.key, kind: data.kind, enabled: data.enabled, sort_order: data.sortOrder, eyebrow: data.eyebrow, title: data.title, subtitle: data.subtitle };
    const { error } = id ? await client.from('wedding_sections').update(row).eq('id', id) : await client.from('wedding_sections').insert(row);
    if (error) return { ok: false, message: error.code === '23505' ? 'This section key already exists.' : error.message };
  }
  revalidateSite();
  return { ok: true };
}

export async function reorderSection(id: string, direction: 'up' | 'down'): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success || (direction !== 'up' && direction !== 'down')) return { ok: false, message: 'Invalid move.' };
  const client = await getServerClient();
  if (client) {
    const { data, error } = await client.from('wedding_sections').select('id').order('sort_order');
    if (error || !data) return { ok: false, message: error?.message ?? 'Unable to read sections.' };
    const ids = (data as { id: string }[]).map((row) => row.id);
    const index = ids.indexOf(id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      const { error: updateError } = await client.from('wedding_sections').update({ sort_order: (position + 1) * 10 }).eq('id', ids[position]);
      if (updateError) return { ok: false, message: updateError.message };
    }
  }
  revalidateSite();
  return { ok: true };
}
