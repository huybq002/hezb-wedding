import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FloatingContact } from '@/components/site/FloatingContact';
import { Footer } from '@/components/site/Footer';
import { Header } from '@/components/site/Header';
import { getMessages } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';
import { getSiteContent } from '@/lib/queries/site';
import { themeToCss } from '@/lib/theme';
import { isLocale, locales } from '@/i18n/routing';

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { settings } = await getSiteContent(locale);
  const messages = getMessages(locale);
  return buildMetadata({ title: settings.seoTitle || messages.metadata.title, description: settings.seoDescription || messages.metadata.description, path: `/${locale}`, image: settings.heroImageUrl.startsWith('https://') ? settings.heroImageUrl : undefined });
}

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const { settings, nav } = await getSiteContent(locale);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeToCss(settings.theme) }} />
      <a className="skip-link" href="#main-content">{messages.common.skipToContent}</a>
      <Header locale={locale} nav={nav} />
      <main id="main-content">{children}</main>
      <Footer locale={locale} nav={nav} settings={settings} />
      <FloatingContact locale={locale} settings={settings} />
    </>
  );
}
