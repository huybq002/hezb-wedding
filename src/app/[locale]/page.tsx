import { notFound } from 'next/navigation';
import { Logo } from '@/components/site/Logo';
import { getMessages } from '@/lib/i18n';
import { isLocale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  return <div className="wrap" style={{ padding: '120px 24px' }}><Logo variant="light" /><h1 className="serif">{messages.common.brand}</h1></div>;
}
