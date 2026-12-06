'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { itemInputSchema, parseItemPayload } from '@/lib/validators/items';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

const idSchema = z.string().uuid();

function revalidateSite() {
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/admin/content');
  revalidatePath('/admin/plans');
}

export async function saveItem(input: unknown, id?: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = itemInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid item.' };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: 'Invalid item id.' };
  let payload: unknown;
  try {
    payload = parseItemPayload(parsed.data.kind, parsed.data.payload);
  } catch (error) {
    const issue = error instanceof z.ZodError ? error.issues[0] : undefined;
    return { ok: false, message: issue ? `${issue.path.join('.') || 'item'}: ${issue.message}` : 'Invalid item content.' };
  }
  const client = await getServerClient();
  if (client) {
    const row = { section_id: parsed.data.sectionId, kind: parsed.data.kind, sort_order: parsed.data.sortOrder, is_published: parsed.data.isPublished, payload };
    const { error } = id ? await client.from('wedding_items').update(row).eq('id', id) : await client.from('wedding_items').insert(row);
    if (error) return { ok: false, message: error.message };
  }
  revalidateSite();
  return { ok: true };
}

export async function deleteItem(id: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success) return { ok: false, message: 'Invalid item id.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_items').delete().eq('id', id);
    if (error) return { ok: false, message: error.message };
  }
  revalidateSite();
  return { ok: true };
}

export async function reorderItem(id: string, direction: 'up' | 'down'): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success || (direction !== 'up' && direction !== 'down')) return { ok: false, message: 'Invalid move.' };
  const client = await getServerClient();
  if (client) {
    const { data: current, error: currentError } = await client.from('wedding_items').select('section_id, kind').eq('id', id).maybeSingle();
    if (currentError || !current) return { ok: false, message: currentError?.message ?? 'Item not found.' };
    const scope = current as { section_id: string; kind: string };
    const { data, error } = await client.from('wedding_items').select('id').eq('section_id', scope.section_id).eq('kind', scope.kind).order('sort_order');
    if (error || !data) return { ok: false, message: error?.message ?? 'Unable to read items.' };
    const ids = (data as { id: string }[]).map((row) => row.id);
    const index = ids.indexOf(id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      const { error: updateError } = await client.from('wedding_items').update({ sort_order: (position + 1) * 10 }).eq('id', ids[position]);
      if (updateError) return { ok: false, message: updateError.message };
    }
  }
  revalidateSite();
  return { ok: true };
}
