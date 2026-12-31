import { Menu } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { withHomeLocale, withLocale } from '@/lib/items';
import type { NavLink } from '@/types/wedding';
import { LocaleSwitch } from './LocaleSwitch';
import { Logo } from './Logo';
import { MenuAutoClose } from './MenuAutoClose';

export function Header({ locale, nav }: { locale: Locale; nav: NavLink[] }) {
  const messages = getMessages(locale);
  const links = nav.filter((link) => link.group === 'header');
  const contact = links.find((link) => link.href === '#contact');
  const menuLinks = links.filter((link) => link !== contact);
  return (
    <nav className="nav" aria-label={messages.nav.main}>
      <a href={withLocale(locale, '/')} aria-label={messages.common.brand}><Logo variant="light" className="nav-logo" /></a>
      <div className="menu">
        {menuLinks.map((link) => <a key={link.id} href={withHomeLocale(locale, link.href)}>{link.label}</a>)}
      </div>
      <LocaleSwitch locale={locale} label={messages.common.langSwitch} />
      {contact ? <a className="btn primary sm" href={withHomeLocale(locale, contact.href)}>{contact.label}</a> : null}
      <button type="button" className="burger" popoverTarget="mobile-menu" aria-label={messages.nav.main}><Menu size={20} aria-hidden="true" /></button>
      <div id="mobile-menu" popover="auto" className="mobile-menu">
        {links.map((link) => <a key={link.id} href={withHomeLocale(locale, link.href)}>{link.label}</a>)}
      </div>
      <MenuAutoClose id="mobile-menu" />
    </nav>
  );
}
