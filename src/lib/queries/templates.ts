import type { Locale } from '../../i18n/routing.ts';
import { fixtureCategories, fixtureTemplates, type RawTemplate } from '../fixtures/templates.ts';
import { pickLocale, type LocalizedText } from '../i18n-content.ts';
import { getPublicClient } from '../supabase/public.ts';
import { getSiteContent } from './site.ts';
import { setSystemSeason } from '../invitation-season.ts';
import type { TemplateView } from '../../types/wedding.ts';

export type TemplateFilter = { categorySlug?: string; colorLabel?: string };
type CategoryRow = { slug: string; name: LocalizedText; sort_order: number };
type TemplateRow = {
  id: string; slug: string; name: LocalizedText; color_label: string; tags: string[];
  html_portrait: string | null; html_landscape: string | null; thumbnail_url: string;
  likes: number; views: number; is_featured: boolean;
  category: { slug: string; name: LocalizedText } | null;
};

const columns = 'id, slug, name, color_label, tags, html_portrait, html_landscape, thumbnail_url, likes, views, is_featured, category:wedding_categories(slug, name)';

function toView(row: RawTemplate, categories: Map<string, LocalizedText>, locale: Locale): TemplateView {
  const categoryName = row.categorySlug ? categories.get(row.categorySlug) : undefined;
  return {
    id: row.id, slug: row.slug, name: pickLocale(row.name, locale),
    category: row.categorySlug && categoryName ? { slug: row.categorySlug, name: pickLocale(categoryName, locale) } : null,
    colorLabel: row.colorLabel, tags: row.tags, htmlPortrait: row.htmlPortrait, htmlLandscape: row.htmlLandscape,
    thumbnailUrl: row.thumbnailUrl, likes: row.likes, views: row.views, isFeatured: row.isFeatured,
  };
}

function fromRow(row: TemplateRow): { raw: RawTemplate; category: { slug: string; name: LocalizedText } | null } {
  return {
    category: row.category,
    raw: {
      id: row.id, slug: row.slug, name: row.name, categorySlug: row.category?.slug ?? null, colorLabel: row.color_label, tags: row.tags,
      htmlPortrait: row.html_portrait, htmlLandscape: row.html_landscape, thumbnailUrl: row.thumbnail_url,
      likes: row.likes, views: row.views, isFeatured: row.is_featured,
    },
  };
}

function fixtureViews(locale: Locale): TemplateView[] {
  const categories = new Map(fixtureCategories.map((category) => [category.slug, category.name]));
  return fixtureTemplates.map((template) => toView(template, categories, locale));
}

export async function listTemplates(filter: TemplateFilter = {}, locale: Locale = 'vi'): Promise<TemplateView[]> {
  // Fixtures only stand in for a missing backend; an empty or failing backend is shown (or raised) as it is.
  let views: TemplateView[] | null = null;
  const client = getPublicClient();
  if (client) {
    const { data, error } = await client.from('wedding_templates').select(columns).eq('is_published', true).order('sort_order').order('created_at', { ascending: false });
    if (error) throw new Error(`wedding templates query failed: ${error.message}`);
    views = ((data ?? []) as unknown as TemplateRow[]).map((row) => {
      const { raw, category } = fromRow(row);
      return toView(raw, new Map(category ? [[category.slug, category.name]] : []), locale);
    });
  }
  const site=await getSiteContent(locale);
  return (views ?? fixtureViews(locale)).map(t=>({...t,htmlPortrait:setSystemSeason(t.htmlPortrait,site.settings.theme.seasonMode),htmlLandscape:setSystemSeason(t.htmlLandscape,site.settings.theme.seasonMode)})).filter((template) =>
    (!filter.categorySlug || template.category?.slug === filter.categorySlug) &&
    (!filter.colorLabel || template.colorLabel === filter.colorLabel));
}

export async function getTemplate(slug: string, locale: Locale = 'vi'): Promise<TemplateView | null> {
  const client = getPublicClient();
  const site=await getSiteContent(locale);
  const seasonal=(t:TemplateView)=>({...t,htmlPortrait:setSystemSeason(t.htmlPortrait,site.settings.theme.seasonMode),htmlLandscape:setSystemSeason(t.htmlLandscape,site.settings.theme.seasonMode)});
  if (!client) { const t=fixtureViews(locale).find((template) => template.slug === slug);return t?seasonal(t):null; }
  const { data, error } = await client.from('wedding_templates').select(columns).eq('slug', slug).eq('is_published', true).maybeSingle();
  if (error) throw new Error(`wedding template query failed: ${error.message}`);
  if (!data) return null;
  const { raw, category } = fromRow(data as unknown as TemplateRow);
  return seasonal(toView(raw, new Map(category ? [[category.slug, category.name]] : []), locale));
}

export async function listCategories(locale: Locale = 'vi'): Promise<{ slug: string; name: string }[]> {
  const client = getPublicClient();
  if (!client) return fixtureCategories.map((category) => ({ slug: category.slug, name: pickLocale(category.name, locale) }));
  const { data, error } = await client.from('wedding_categories').select('slug, name, sort_order').order('sort_order');
  if (error) throw new Error(`wedding categories query failed: ${error.message}`);
  return ((data ?? []) as CategoryRow[]).map((row) => ({ slug: row.slug, name: pickLocale(row.name, locale) }));
}
