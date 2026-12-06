import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { getMessages } from '@/lib/i18n';
import { getAdminSettings } from '@/lib/queries/admin';

export const metadata = { title: 'Settings | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminSettingsPage() {
  const labels = getMessages('vi').admin;
  const settings = await getAdminSettings();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.site}</p><h1>{labels.nav.settings}</h1></div></div>
      <SettingsEditor initial={settings} labels={labels.settingsPage} />
    </>
  );
}
