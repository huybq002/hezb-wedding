import { getServerClient } from '../supabase/server.ts';
import type { LeadStatus } from '../validators/lead.ts';

export type AdminLead = {
  id: string;
  name: string;
  contact: string;
  weddingDate: string;
  message: string;
  templateName: string;
  utm: string;
  locale: 'vi' | 'en';
  status: LeadStatus;
  note: string;
  createdAt: string;
};

type LeadRow = {
  id: string; name: string; contact: string; wedding_date: string | null; message: string | null;
  utm_source: string | null; utm_medium: string | null; utm_campaign: string | null;
  locale: 'vi' | 'en'; status: LeadStatus; admin_note: string; created_at: string;
  template: { name: { vi: string; en: string } } | null;
};

export async function getAdminLeads(): Promise<AdminLead[]> {
  const client = await getServerClient();
  if (!client) return [];
  const { data, error } = await client
    .from('wedding_leads')
    .select('id, name, contact, wedding_date, message, utm_source, utm_medium, utm_campaign, locale, status, admin_note, created_at, template:wedding_templates(name)')
    .order('created_at', { ascending: false })
    .limit(1000);
  if (error || !data) return [];
  return (data as unknown as LeadRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    contact: row.contact,
    weddingDate: row.wedding_date ?? '',
    message: row.message ?? '',
    templateName: row.template?.name.vi ?? '',
    utm: [row.utm_source, row.utm_medium, row.utm_campaign].filter(Boolean).join(' / '),
    locale: row.locale,
    status: row.status,
    note: row.admin_note,
    createdAt: row.created_at.slice(0, 16).replace('T', ' '),
  }));
}

export type DashboardCounts = { newLeads: number; totalLeads: number; templates: number; publishedTemplates: number };

async function count(table: string, filter?: { column: string; value: string | boolean }): Promise<number> {
  const client = await getServerClient();
  if (!client) return 0;
  let query = client.from(table).select('id', { count: 'exact', head: true });
  if (filter) query = query.eq(filter.column, filter.value);
  const { count: total, error } = await query;
  return error ? 0 : (total ?? 0);
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
  const [newLeads, totalLeads, templates, publishedTemplates] = await Promise.all([
    count('wedding_leads', { column: 'status', value: 'new' }),
    count('wedding_leads'),
    count('wedding_templates'),
    count('wedding_templates', { column: 'is_published', value: true }),
  ]);
  return { newLeads, totalLeads, templates, publishedTemplates };
}

export type AdminTemplate = {
  id: string; slug: string; name: { vi: string; en: string }; categoryId: string | null; colorLabel: string; tags: string[];
  htmlPortrait: string | null; htmlLandscape: string | null; thumbnailUrl: string; likes: number; views: number;
  isFeatured: boolean; isPublished: boolean; sortOrder: number;
};
export type AdminCategory = { id: string; slug: string; name: { vi: string; en: string }; sortOrder: number };

type TemplateRow = {
  id: string; slug: string; name: { vi: string; en: string }; category_id: string | null; color_label: string; tags: string[];
  html_portrait: string | null; html_landscape: string | null; thumbnail_url: string; likes: number; views: number;
  is_featured: boolean; is_published: boolean; sort_order: number;
};
type CategoryRow = { id: string; slug: string; name: { vi: string; en: string }; sort_order: number };

const templateColumns = 'id, slug, name, category_id, color_label, tags, html_portrait, html_landscape, thumbnail_url, likes, views, is_featured, is_published, sort_order';

function toAdminTemplate(row: TemplateRow): AdminTemplate {
  return {
    id: row.id, slug: row.slug, name: row.name, categoryId: row.category_id, colorLabel: row.color_label, tags: row.tags,
    htmlPortrait: row.html_portrait, htmlLandscape: row.html_landscape, thumbnailUrl: row.thumbnail_url, likes: row.likes, views: row.views,
    isFeatured: row.is_featured, isPublished: row.is_published, sortOrder: row.sort_order,
  };
}

export async function getAdminTemplates(): Promise<AdminTemplate[]> {
  const client = await getServerClient();
  if (!client) return [];
  const { data, error } = await client.from('wedding_templates').select(templateColumns).order('sort_order').order('created_at', { ascending: false });
  return error || !data ? [] : (data as unknown as TemplateRow[]).map(toAdminTemplate);
}

export async function getAdminTemplate(id: string): Promise<AdminTemplate | null> {
  const client = await getServerClient();
  if (!client) return null;
  const { data, error } = await client.from('wedding_templates').select(templateColumns).eq('id', id).maybeSingle();
  return error || !data ? null : toAdminTemplate(data as unknown as TemplateRow);
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const client = await getServerClient();
  if (!client) return [];
  const { data, error } = await client.from('wedding_categories').select('id, slug, name, sort_order').order('sort_order');
  return error || !data ? [] : (data as unknown as CategoryRow[]).map((row) => ({ id: row.id, slug: row.slug, name: row.name, sortOrder: row.sort_order }));
}
