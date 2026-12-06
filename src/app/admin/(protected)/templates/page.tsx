import Link from 'next/link';
import { TemplateTable } from '@/components/admin/TemplateTable';
import { getMessages } from '@/lib/i18n';
import { getAdminTemplates } from '@/lib/queries/admin';

export const metadata = { title: 'Templates | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminTemplatesPage() {
  const labels = getMessages('vi').admin;
  const templates = await getAdminTemplates();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.library}</p><h1>{labels.nav.templates}</h1></div><Link className="btn primary sm" href="/admin/templates/new">{labels.templatesPage.add}</Link></div>
      <TemplateTable templates={templates} labels={labels.templatesPage.table} />
    </>
  );
}
