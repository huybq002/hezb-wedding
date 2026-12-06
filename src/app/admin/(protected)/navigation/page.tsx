import { NavEditor } from '@/components/admin/NavEditor';
import { getMessages } from '@/lib/i18n';
import { getAdminNav } from '@/lib/queries/admin';

export const metadata = { title: 'Menu | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminNavigationPage() {
  const labels = getMessages('vi').admin;
  const links = await getAdminNav();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.site}</p><h1>{labels.nav.navigation}</h1></div></div>
      <NavEditor links={links} labels={labels.navPage} />
    </>
  );
}
