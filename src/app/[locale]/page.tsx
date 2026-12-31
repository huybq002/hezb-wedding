import { parseSeasonPreview } from '@/lib/seasons';
import { notFound } from 'next/navigation';
import { SectionRenderer } from '@/components/site/SectionRenderer';
import { listTemplates } from '@/lib/queries/templates';
import { getSiteContent } from '@/lib/queries/site';
import { isLocale } from '@/i18n/routing';

export default async function HomePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ previewSeason?: string | string[] }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ settings, sections }, templates] = await Promise.all([getSiteContent(locale), listTemplates({}, locale)]);
  const previewSeason = parseSeasonPreview((await searchParams).previewSeason);
  return <SectionRenderer sections={sections} templates={templates} settings={settings} locale={locale} previewSeason={previewSeason} />;
}
