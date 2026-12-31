import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { withHomeLocale } from '@/lib/items';
import type { NavGroup, NavLink, SiteSettings } from '@/types/wedding';
import { Logo } from './Logo';

export function Footer({ locale, nav, settings }: { locale: Locale; nav: NavLink[]; settings: SiteSettings }) {
  const messages = getMessages(locale);
  const columns: { group: NavGroup; title: string }[] = [
    { group: 'footer_explore', title: messages.site.explore },
    { group: 'footer_support', title: messages.site.support },
    { group: 'footer_occasions', title: messages.site.occasions },
  ];
  return (
    <footer className="site-footer" aria-label={messages.nav.footer}>
      <div className="wrap">
        <div className="fgrid">
          <div><Logo variant="light" /></div>
          {columns.map((column) => (
            <div key={column.group}>
              <h3>{column.title}</h3>
              {nav.filter((link) => link.group === column.group).map((link) => <a key={link.id} href={withHomeLocale(locale, link.href)}>{link.label}</a>)}
            </div>
          ))}
        </div>
        <div className="copy">{settings.copyright} · {messages.site.poweredBy}</div>
      </div>
    </footer>
  );
}
