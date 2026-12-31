import { ThemeEditor } from '@/components/admin/ThemeEditor';
import { getMessages } from '@/lib/i18n';
import { getAdminSettings } from '@/lib/queries/admin';

export const metadata = { title: 'Colours | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminThemePage() {
  const labels = getMessages('vi').admin;
  const settings = await getAdminSettings();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.site}</p><h1>{labels.nav.theme}</h1></div></div>
      <ThemeEditor initial={settings.theme} labels={labels.themePage} heroImageUrl={settings.heroImageUrl} />
    </>
  );
}
