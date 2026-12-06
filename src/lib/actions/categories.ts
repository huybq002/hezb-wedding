'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { categoryInputSchema } from '@/lib/validators/category';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

const idSchema = z.string().uuid();

function revalidateAll() {
  revalidatePath('/[locale]', 'page');
  revalidatePath('/[locale]/templates', 'page');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/templates');
}

export async function saveCategory(input: unknown, id?: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid category.' };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: 'Invalid category id.' };
  const client = await getServerClient();
  if (client) {
    const row = { slug: parsed.data.slug, name: parsed.data.name, sort_order: parsed.data.sortOrder };
    const { error } = id ? await client.from('wedding_categories').update(row).eq('id', id) : await client.from('wedding_categories').insert(row);
    if (error) return { ok: false, message: error.code === '23505' ? 'This slug is already used by another category.' : error.message };
  }
  revalidateAll();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success) return { ok: false, message: 'Invalid category id.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_categories').delete().eq('id', id);
    if (error) return { ok: false, message: error.message };
  }
  revalidateAll();
  return { ok: true };
}

export async function reorderCategory(id: string, direction: 'up' | 'down'): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success || (direction !== 'up' && direction !== 'down')) return { ok: false, message: 'Invalid move.' };
  const client = await getServerClient();
  if (client) {
    const { data, error } = await client.from('wedding_categories').select('id').order('sort_order');
    if (error || !data) return { ok: false, message: error?.message ?? 'Unable to read categories.' };
    const ids = (data as { id: string }[]).map((row) => row.id);
    const index = ids.indexOf(id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      const { error: updateError } = await client.from('wedding_categories').update({ sort_order: position * 10 }).eq('id', ids[position]);
      if (updateError) return { ok: false, message: updateError.message };
    }
  }
  revalidateAll();
  return { ok: true };
}
