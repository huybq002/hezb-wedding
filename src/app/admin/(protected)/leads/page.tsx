import { LeadTable } from '@/components/admin/LeadTable';
import { getMessages } from '@/lib/i18n';
import { getAdminLeads } from '@/lib/queries/admin';

export const metadata = { title: 'Leads | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminLeadsPage() {
  const labels = getMessages('vi').admin;
  const leads = await getAdminLeads();
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">{labels.inbox}</p><h1>{labels.nav.leads}</h1></div></div>
      <LeadTable leads={leads} labels={labels.leads} />
    </>
  );
}
