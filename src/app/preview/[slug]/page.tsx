import { InvitationFullFrame } from '@/components/site/InvitationFullFrame';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTemplate } from '@/lib/queries/templates';
import { buildSrcdoc } from '@/lib/template-frame';
import { siteUrl, storageHost } from '@/lib/site-env';

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: 'Xem thiệp cưới | Hezb Wedding', robots: { index: false, follow: false } };

export default async function InvitationPreview({ params }: Props) {
  const { slug } = await params;
  const template = await getTemplate(slug, 'vi');
  const html = template?.htmlPortrait || template?.htmlLandscape;
  if (!template || !html) notFound();
  return <main className="invitation-full-preview">
    <InvitationFullFrame slug={template.slug} name={template.name} srcDoc={buildSrcdoc(html, storageHost(), siteUrl())}/>
    <a href={`/vi/templates/${template.slug}`} aria-label="Quay lại trang mẫu thiệp" className="invitation-back">‹</a>
  </main>;
}
