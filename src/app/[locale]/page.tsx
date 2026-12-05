import { notFound } from 'next/navigation';
import { SectionRenderer } from '@/components/site/SectionRenderer';
import { listTemplates } from '@/lib/queries/templates';
import { getSiteContent } from '@/lib/queries/site';
import { isLocale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ settings, sections }, templates] = await Promise.all([getSiteContent(locale), listTemplates({}, locale)]);
  return <SectionRenderer sections={sections} templates={templates} settings={settings} locale={locale} />;
}
