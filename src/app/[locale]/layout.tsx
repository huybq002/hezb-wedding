import { notFound } from 'next/navigation';
import { getMessages } from '@/lib/i18n';
import { isLocale, locales } from '@/i18n/routing';

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  return <><a className="skip-link" href="#main-content">{messages.common.skipToContent}</a><main id="main-content">{children}</main></>;
}
