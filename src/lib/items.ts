import type { Locale } from '../i18n/routing.ts';
import type { Resolved } from './i18n-content.ts';
import type { ItemKind, SiteSection, StoredPayload } from '../types/wedding.ts';

/** Typed payloads of one kind from a section, in display order. The item `kind` discriminates the payload shape. */
export function payloadsOf<K extends ItemKind>(section: SiteSection, kind: K): Resolved<StoredPayload<K>>[] {
  return section.items.filter((item) => item.kind === kind).map((item) => item.payload as unknown as Resolved<StoredPayload<K>>);
}

/** Prefixes internal paths with the locale; anchors and absolute URLs pass through (anchors stay on the current page). */
export function withLocale(locale: Locale, href: string): string {
  if (href.startsWith('/') && !href.startsWith('//')) return `/${locale}${href === '/' ? '' : href}`;
  return href;
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'vi' ? 'en' : 'vi';
}

/** Global navigation anchors always target the homepage, even on a template detail page. */
export function withHomeLocale(locale: Locale, href: string): string {
  return href.startsWith('#') ? `/${locale}${href}` : withLocale(locale, href);
}
