import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import type { SiteSettings } from '@/types/wedding';

export function FloatingContact({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const messages = getMessages(locale);
  const zalo = settings.showZalo && settings.zaloUrl;
  const phone = settings.showPhone && settings.phone;
  if (!zalo && !phone) return null;
  return (
    <div className="fab">
      {zalo ? <a className="zalo" href={settings.zaloUrl} target="_blank" rel="noopener noreferrer" aria-label={messages.site.zalo}>Zalo</a> : null}
      {phone ? <a className="tel" href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`} aria-label={messages.site.call}>☎</a> : null}
    </div>
  );
}
