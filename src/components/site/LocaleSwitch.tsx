'use client';

import { usePathname } from 'next/navigation';
import type { Locale } from '@/i18n/routing';

export function LocaleSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const target: Locale = locale === 'vi' ? 'en' : 'vi';
  const rest = pathname.replace(/^[/](vi|en)(?=[/]|$)/, '');
  return <a className="lang" href={`/${target}${rest}`} hrefLang={target} lang={target} aria-label={label}>{target.toUpperCase()}</a>;
}
