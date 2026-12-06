import Link from 'next/link';
import { getMessages } from '@/lib/i18n';
import { getDashboardCounts } from '@/lib/queries/admin';

export const metadata = { title: 'Dashboard | Hezb Wedding', robots: { index: false, follow: false } };

export default async function AdminDashboard() {
  const labels = getMessages('vi').admin;
  const counts = await getDashboardCounts();
  const stats = [[labels.statNew, counts.newLeads], [labels.statLeads, counts.totalLeads], [labels.statTemplates, counts.templates], [labels.statPublished, counts.publishedTemplates]] as const;
  return (
    <>
      <div className="admin-topline"><div><p className="eyebrow">Hezb Wedding</p><h1>{labels.nav.dashboard}</h1></div><Link className="btn sm" href="/vi" target="_blank">{labels.nav.website}</Link></div>
      <div className="stat-grid">{stats.map(([label, value]) => <div className="stat-card" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
      <p><Link className="btn primary sm" href="/admin/leads">{labels.openInbox}</Link></p>
    </>
  );
}
