'use server';

import { revalidatePath } from 'next/cache';
import { toCsv } from '@/lib/csv';
import { getAdminLeads } from '@/lib/queries/admin';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';
import { leadUpdateSchema } from '@/lib/validators/lead';
import type { LeadStatus } from '@/lib/validators/lead';
import { z } from 'zod';

export type MutationResult = { ok: true } | { ok: false; message: string };

export async function updateLead(id: string, patch: { status: LeadStatus; note: string }): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = leadUpdateSchema.safeParse({ id, ...patch });
  if (!parsed.success) return { ok: false, message: 'Invalid lead update.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_leads').update({ status: parsed.data.status, admin_note: parsed.data.note }).eq('id', parsed.data.id);
    if (error) return { ok: false, message: error.message };
  }
  revalidatePath('/admin');
  revalidatePath('/admin/leads');
  return { ok: true };
}

export async function deleteLead(id: string): Promise<MutationResult> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) return { ok: false, message: 'Invalid lead id.' };
  const client = await getServerClient();
  if (client) {
    const { error } = await client.from('wedding_leads').delete().eq('id', parsed.data);
    if (error) return { ok: false, message: error.message };
  }
  revalidatePath('/admin');
  revalidatePath('/admin/leads');
  return { ok: true };
}

export async function exportLeadsCsv(): Promise<{ ok: true; csv: string } | { ok: false; message: string }> {
  if (!(await requireAdmin())) return { ok: false, message: 'Admin access required.' };
  const leads = await getAdminLeads();
  const header = ['Created', 'Name', 'Contact', 'Wedding date', 'Template', 'Status', 'Message', 'Note', 'Source', 'Locale'];
  const rows = leads.map((lead) => [lead.createdAt, lead.name, lead.contact, lead.weddingDate, lead.templateName, lead.status, lead.message, lead.note, lead.utm, lead.locale]);
  return { ok: true, csv: toCsv([header, ...rows]) };
}
