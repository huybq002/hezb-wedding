import { ArrowLeft } from 'lucide-react';
import { InvitationFullFrame } from '@/components/site/InvitationFullFrame';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTemplate } from '@/lib/queries/templates';
import { buildSrcdoc } from '@/lib/template-frame';
import { siteUrl, storageHost } from '@/lib/site-env';
import { withLocale } from '@/lib/items';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };
export const metadata: Metadata = { title: 'Xem thiệp cưới | Hezb Wedding', robots: { index: false, follow: false } };

export default async function InvitationPreview({ params, searchParams }: Props) {
  const { slug } = await params;
  const locale = (await searchParams).lang === 'en' ? 'en' : 'vi';
  const template = await getTemplate(slug, locale);
  const html = template?.htmlPortrait || template?.htmlLandscape;
  if (!template || !html) notFound();
  return (
    <main className="invitation-full-preview">
      <div className="invitation-preview-bar" lang={locale}>
        <a className="invitation-back" href={withLocale(locale, `/templates/${template.slug}`)}><ArrowLeft size={17} aria-hidden="true" />{locale === 'vi' ? 'Quay lại mẫu' : 'Back to template'}</a>
        <span>{template.name}</span>
      </div>
      <InvitationFullFrame slug={template.slug} name={template.name} srcDoc={buildSrcdoc(html, storageHost(), siteUrl(),'interactive',{opening:true})} />
    </main>
  );
}
