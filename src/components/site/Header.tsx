import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';
import type { NavLink } from '@/types/wedding';
import { LocaleSwitch } from './LocaleSwitch';
import { Logo } from './Logo';

export function Header({ locale, nav }: { locale: Locale; nav: NavLink[] }) {
  const messages = getMessages(locale);
  const links = nav.filter((link) => link.group === 'header');
  return (
    <nav className="nav" aria-label={messages.nav.main}>
      <a href={withLocale(locale, '/')} aria-label={messages.common.brand}><Logo variant="light" className="nav-logo" /></a>
      <div className="menu">
        {links.map((link) => <a key={link.id} href={withLocale(locale, link.href)}>{link.label}</a>)}
      </div>
      <LocaleSwitch locale={locale} label={messages.common.langSwitch} />
      <a className="btn primary sm" href={`${withLocale(locale, '/')}#contact`}>{messages.site.consult}</a>
    </nav>
  );
}
