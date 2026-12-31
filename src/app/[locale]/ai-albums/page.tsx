import { notFound, permanentRedirect } from 'next/navigation';
import { isLocale } from '@/i18n/routing';
import { withLocale } from '@/lib/items';

export default async function LegacyAlbumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  permanentRedirect(withLocale(locale, '/photo-albums'));
}
