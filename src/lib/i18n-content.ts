import type { Locale } from '../i18n/routing.ts';

export type LocalizedText = { vi: string; en: string };

export type Resolved<T> = T extends LocalizedText
  ? string
  : T extends (infer U)[]
    ? Resolved<U>[]
    : T extends object
      ? { [K in keyof T]: Resolved<T[K]> }
      : T;

export function isLocalizedText(value: unknown): value is LocalizedText {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  const record = value as Record<string, unknown>;
  return keys.length === 2 && typeof record.vi === 'string' && typeof record.en === 'string';
}

/** Returns the requested language; an empty or blank English value falls back to Vietnamese. */
export function pickLocale(text: LocalizedText, locale: Locale): string {
  if (locale === 'vi') return text.vi;
  return text.en.trim().length > 0 ? text.en : text.vi;
}

export function resolveDeep<T>(value: T, locale: Locale): Resolved<T> {
  if (isLocalizedText(value)) return pickLocale(value, locale) as Resolved<T>;
  if (Array.isArray(value)) return value.map((entry) => resolveDeep(entry, locale)) as Resolved<T>;
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = resolveDeep(entry, locale);
    return out as Resolved<T>;
  }
  return value as Resolved<T>;
}

export const emptyText: LocalizedText = { vi: '', en: '' };
