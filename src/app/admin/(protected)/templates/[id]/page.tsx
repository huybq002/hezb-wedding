import { notFound } from 'next/navigation';
import { TemplateEditor } from '@/components/admin/TemplateEditor';
import { getMessages } from '@/lib/i18n';
import { getAdminCategories, getAdminTemplate, getAdminSettings } from '@/lib/queries/admin';
import { storageHost } from '@/lib/site-env';

export const metadata = { title: 'Edit template | Hezb Wedding', robots: { index: false, follow: false } };

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [template, categories, settings] = await Promise.all([getAdminTemplate(id), getAdminCategories(), getAdminSettings()]);
  if (!template) notFound();
  const messages = getMessages('vi');
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{messages.admin.library}</p><h1>{template.name.vi}</h1></div></div>
      <TemplateEditor template={template} categories={categories} colors={messages.colors} storageHost={storageHost()} labels={messages.admin.templatesPage.editor} systemSeason={settings.theme.seasonMode} />
    </>
  );
}
