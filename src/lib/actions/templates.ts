'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { sanitizeTemplateHtml, validateTemplateHtml } from '@/lib/template-frame';
import { templateInputSchema } from '@/lib/validators/template';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

const idSchema = z.string().uuid();

function revalidatePublic() {
  revalidatePath('/[locale]', 'page');
  revalidatePath('/[locale]/templates', 'page');
  revalidatePath('/[locale]/templates/[slug]', 'page');
  revalidatePath('/admin/templates');
  revalidatePath('/preview/[slug]', 'page');
}

export async function saveTemplate(input: unknown, id?: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = templateInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid template.' };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: 'Invalid template id.' };
  const data = parsed.data;
  const documents: { htmlPortrait: string | null; htmlLandscape: string | null } = { htmlPortrait: null, htmlLandscape: null };
  for (const key of ['htmlPortrait', 'htmlLandscape'] as const) {
    const raw = data[key];
    if (raw === null || raw.trim() === '') continue;
    const clean = sanitizeTemplateHtml(raw);
    const check = validateTemplateHtml(clean);
    if (!check.ok) return { ok: false, message: check.message };
    documents[key] = clean;
  }
  if (documents.htmlPortrait === null && documents.htmlLandscape === null) return { ok: false, message: 'Add HTML for at least one orientation.' };
  const client = await getServerClient();
  if (client) {
    const row = {
      slug: data.slug, name: data.name, category_id: data.categoryId, color_label: data.colorLabel, tags: data.tags,
      html_portrait: documents.htmlPortrait, html_landscape: documents.htmlLandscape, thumbnail_url: data.thumbnailUrl,
      is_featured: data.isFeatured, is_published: data.isPublished, sort_order: data.sortOrder,
    };
    const { error } = id ? await client.from('wedding_templates').update(row).eq('id', id) : await client.from('wedding_templates').insert(row);
    if (error) return { ok: false, message: error.code === '23505' ? 'This slug is already used by another template. Choose a different slug.' : error.message };
  }
  revalidatePublic();
  return { ok: true };
}

export async function deleteTemplate(id: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success) return { ok: false, message: 'Invalid template id.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_templates').delete().eq('id', id);
    if (error) return { ok: false, message: error.message };
  }
  revalidatePublic();
  return { ok: true };
}

export async function toggleTemplate(id: string, field: 'is_published' | 'is_featured', value: boolean): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsedField = z.enum(['is_published', 'is_featured']).safeParse(field);
  if (!idSchema.safeParse(id).success || !parsedField.success || typeof value !== 'boolean') return { ok: false, message: 'Invalid update.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_templates').update({ [parsedField.data]: value }).eq('id', id);
    if (error) return { ok: false, message: error.message };
  }
  revalidatePublic();
  return { ok: true };
}

export async function reorderTemplate(id: string, direction: 'up' | 'down'): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  if (!idSchema.safeParse(id).success || (direction !== 'up' && direction !== 'down')) return { ok: false, message: 'Invalid move.' };
  const client = await getServerClient();
  if (client) {
    const { data, error } = await client.from('wedding_templates').select('id').order('sort_order').order('created_at', { ascending: false });
    if (error || !data) return { ok: false, message: error?.message ?? 'Unable to read templates.' };
    const ids = (data as { id: string }[]).map((row) => row.id);
    const index = ids.indexOf(id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      const { error: updateError } = await client.from('wedding_templates').update({ sort_order: position * 10 }).eq('id', ids[position]);
      if (updateError) return { ok: false, message: updateError.message };
    }
  }
  revalidatePublic();
  return { ok: true };
}
