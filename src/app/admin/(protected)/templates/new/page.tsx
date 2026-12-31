import { TemplateEditor } from '@/components/admin/TemplateEditor';
import { getMessages } from '@/lib/i18n';
import { getAdminCategories, getAdminSettings } from '@/lib/queries/admin';
import { storageHost } from '@/lib/site-env';

export const metadata = { title: 'New template | Hezb Wedding', robots: { index: false, follow: false } };

export default async function NewTemplatePage() {
  const messages = getMessages('vi');
  const [categories,settings] = await Promise.all([getAdminCategories(),getAdminSettings()]);
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{messages.admin.library}</p><h1>{messages.admin.templatesPage.add}</h1></div></div>
      <TemplateEditor template={null} categories={categories} colors={messages.colors} storageHost={storageHost()} labels={messages.admin.templatesPage.editor} systemSeason={settings.theme.seasonMode} />
    </>
  );
}
