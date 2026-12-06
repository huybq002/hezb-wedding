import { SectionManager } from '@/components/admin/SectionManager';
import { getMessages } from '@/lib/i18n';
import { getAdminSections } from '@/lib/queries/admin';

export const metadata = { title: 'Plans | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminPlansPage() {
  const labels = getMessages('vi').admin;
  const sections = await getAdminSections();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.site}</p><h1>{labels.nav.plans}</h1></div></div>
      <SectionManager sections={sections} labels={labels.contentPage.manager} only="plans" />
    </>
  );
}
