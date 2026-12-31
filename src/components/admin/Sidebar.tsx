'use client';

import { ExternalLink, FileText, Images, Inbox, LayoutDashboard, LogOut, Menu, MessageCircle, Palette, Receipt, Settings, Tags } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutAdmin } from '@/lib/actions/auth';

type Labels = { dashboard: string; leads: string; templates: string; categories: string; content: string; plans: string; theme: string; navigation: string; settings: string; website: string; logout: string };

export function Sidebar({ labels }: { labels: Labels }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = [
    ['/admin', labels.dashboard, LayoutDashboard], ['/admin/leads', labels.leads, Inbox], ['/admin/templates', labels.templates, Images],
    ['/admin/wishes', 'Lời chúc', MessageCircle], ['/admin/categories', labels.categories, Tags], ['/admin/content', labels.content, FileText], ['/admin/plans', labels.plans, Receipt], ['/admin/theme', labels.theme, Palette],
    ['/admin/navigation', labels.navigation, Menu], ['/admin/settings', labels.settings, Settings],
  ] as const;
  return (
    <aside className="admin-sidebar">
      <h2>Hezb Wedding</h2>
      <nav className="admin-nav" aria-label="Admin">
        {items.map(([href, label, Icon]) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return <Link key={href} href={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}><Icon size={16} />{label}</Link>;
        })}
        <Link href="/vi" target="_blank"><ExternalLink size={16} />{labels.website}</Link>
        <button className="admin-nav-link" type="button" onClick={() => { void logoutAdmin().then(() => router.push('/admin/login')); }}><LogOut size={16} />{labels.logout}</button>
      </nav>
    </aside>
  );
}
