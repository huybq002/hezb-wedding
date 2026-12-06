import { CategoryManager } from '@/components/admin/CategoryManager';
import { getMessages } from '@/lib/i18n';
import { getAdminCategories } from '@/lib/queries/admin';

export const metadata = { title: 'Categories | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminCategoriesPage() {
  const labels = getMessages('vi').admin;
  const categories = await getAdminCategories();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.library}</p><h1>{labels.nav.categories}</h1></div></div>
      <CategoryManager categories={categories} labels={labels.categoriesPage} />
    </>
  );
}
