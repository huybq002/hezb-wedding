import { cache } from 'react';
import type { Locale } from '../../i18n/routing.ts';
import { fixtureItems, fixtureNav, fixtureSections, fixtureSettings, type RawItem, type RawNav, type RawSection, type RawSettings } from '../fixtures/site.ts';
import { defaultTheme } from '../theme.ts';
import { emptyText, resolveDeep, type LocalizedText } from '../i18n-content.ts';
import { getPublicClient } from '../supabase/public.ts';
import type { ItemKind, NavGroup, SectionKind, SiteContent, SiteItem, StoredPayload } from '../../types/wedding.ts';
import { parseItemPayload } from '../validators/items.ts';

/** Sections that stay visible even when they have no published items. */
const alwaysShown: SectionKind[] = ['hero', 'popular_templates', 'cta'];

export type RawSiteContent = { settings: RawSettings; sections: RawSection[]; items: RawItem[]; nav: RawNav[] };

/** Pure: turns raw rows into the locale-resolved view the page renders. */
export function buildSiteContent(raw: RawSiteContent, locale: Locale): SiteContent {
  const sections = raw.sections
    .filter((section) => section.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((section) => {
      const items: SiteItem[] = raw.items
        .filter((item) => item.sectionKey === section.key)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item, index) => ({ id: `${section.key}-${index}`, kind: item.kind, sortOrder: item.sortOrder, payload: resolveDeep(item.payload, locale) }));
      return {
        id: section.key,
        key: section.key,
        kind: section.kind,
        enabled: section.enabled,
        sortOrder: section.sortOrder,
        eyebrow: resolveDeep(section.eyebrow, locale),
        title: resolveDeep(section.title, locale),
        subtitle: resolveDeep(section.subtitle, locale),
        items,
      };
    })
    .filter((section) => section.items.length > 0 || alwaysShown.includes(section.kind));
  const nav = raw.nav
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((link, index) => ({ id: `${link.group}-${index}`, group: link.group, label: resolveDeep(link.label, locale), href: link.href, sortOrder: link.sortOrder }));
  const { seoTitle, seoDescription, copyright, ...rest } = raw.settings;
  return {
    settings: { ...rest, seoTitle: resolveDeep(seoTitle, locale), seoDescription: resolveDeep(seoDescription, locale), copyright: resolveDeep(copyright, locale) },
    sections,
    nav,
  };
}

type SettingsRow = {
  theme: Partial<RawSettings['theme']> | null;
  hero_image_url: string; zalo_url: string; phone: string; show_zalo: boolean; show_phone: boolean;
  hearts_enabled: boolean; envelope_enabled: boolean;
  seo_title: LocalizedText; seo_description: LocalizedText; copyright: LocalizedText;
};
type SectionRow = { id: string; key: string; kind: SectionKind; enabled: boolean; sort_order: number; eyebrow: LocalizedText; title: LocalizedText; subtitle: LocalizedText };
type ItemRow = { section_id: string; kind: ItemKind; sort_order: number; payload: unknown };
type NavRow = { grp: NavGroup; label: LocalizedText; href: string; sort_order: number };

async function loadRaw(): Promise<RawSiteContent | null> {
  const client = getPublicClient();
  if (!client) return null;
  const [settingsRes, sectionsRes, itemsRes, navRes] = await Promise.all([
    client.from('wedding_settings').select('*').eq('id', 1).maybeSingle(),
    client.from('wedding_sections').select('*').eq('enabled', true).order('sort_order'),
    client.from('wedding_items').select('section_id, kind, sort_order, payload').eq('is_published', true).order('sort_order'),
    client.from('wedding_nav_links').select('grp, label, href, sort_order').eq('enabled', true).order('sort_order'),
  ]);
  // Fixtures are only for a missing backend. A failing or empty backend must never show demo content as if it were real.
  const failure = settingsRes.error ?? sectionsRes.error ?? itemsRes.error ?? navRes.error;
  if (failure) throw new Error(`wedding content query failed: ${failure.message}`);
  const sectionRows = (sectionsRes.data ?? []) as SectionRow[];
  const row = settingsRes.data as SettingsRow | null;
  const settings: RawSettings = row
    ? {
        theme: { ...defaultTheme, ...(row.theme ?? {}) },
        heroImageUrl: row.hero_image_url, zaloUrl: row.zalo_url, phone: row.phone,
        showZalo: row.show_zalo, showPhone: row.show_phone, heartsEnabled: row.hearts_enabled, envelopeEnabled: row.envelope_enabled,
        seoTitle: row.seo_title ?? emptyText, seoDescription: row.seo_description ?? emptyText, copyright: row.copyright ?? emptyText,
      }
    : fixtureSettings;
  const keyById = new Map(sectionRows.map((section) => [section.id, section.key]));
  const items: RawItem[] = [];
  for (const item of (itemsRes.data ?? []) as ItemRow[]) {
    const sectionKey = keyById.get(item.section_id);
    if (!sectionKey) continue;
    try {
      items.push({ sectionKey, kind: item.kind, sortOrder: item.sort_order, payload: parseItemPayload(item.kind, item.payload) as StoredPayload });
    } catch {
      // A malformed item must not take the page down; skip it.
    }
  }
  return {
    settings,
    sections: sectionRows.map((section) => ({ key: section.key, kind: section.kind, enabled: section.enabled, sortOrder: section.sort_order, eyebrow: section.eyebrow, title: section.title, subtitle: section.subtitle })),
    items,
    nav: ((navRes.data ?? []) as NavRow[]).map((link) => ({ group: link.grp, label: link.label, href: link.href, sortOrder: link.sort_order })),
  };
}

async function loadSiteContent(locale: Locale): Promise<SiteContent> {
  const raw = await loadRaw();
  return buildSiteContent(raw ?? { settings: fixtureSettings, sections: [...fixtureSections], items: [...fixtureItems], nav: [...fixtureNav] }, locale);
}

/** Memoised per request so layout and page share one round trip. */
export const getSiteContent: (locale?: Locale) => Promise<SiteContent> = cache((locale: Locale = 'vi') => loadSiteContent(locale));
