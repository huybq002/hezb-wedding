import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LeadForm } from '@/components/site/LeadForm';
import { getMessages } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';
import { listTemplates } from '@/lib/queries/templates';
import { isLocale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return buildMetadata({ title: messages.lead.pageTitle, description: messages.lead.pageSub, path: `/${locale}/contact` });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const templates = await listTemplates({}, locale);
  return (
    <section className="section" style={{ paddingTop: 130 }}>
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h1 className="serif">{messages.lead.pageTitle}</h1>
        <p className="sub">{messages.lead.pageSub}</p>
        <div className="cta" style={{ margin: '24px 0 0' }}>
          <Suspense fallback={null}><LeadForm locale={locale} templates={templates.map((template) => ({ slug: template.slug, name: template.name }))} /></Suspense>
        </div>
      </div>
    </section>
  );
}
