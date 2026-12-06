import { SectionManager } from '@/components/admin/SectionManager';
import { getMessages } from '@/lib/i18n';
import { getAdminSections } from '@/lib/queries/admin';

export const metadata = { title: 'Page content | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminContentPage() {
  const labels = getMessages('vi').admin;
  const sections = await getAdminSections();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.site}</p><h1>{labels.nav.content}</h1></div></div>
      <p className="admin-note">{labels.contentPage.intro}</p>
      <SectionManager sections={sections} labels={labels.contentPage.manager} />
    </>
  );
}
