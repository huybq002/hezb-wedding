import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import type { SiteSection, SiteSettings } from '@/types/wedding';
import { HeartsLayer } from '../HeartsLayer';
import { RichTitle } from '../RichTitle';

export function Cta({ section, settings, locale }: { section: SiteSection; settings: SiteSettings; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <section className="section" id="contact" aria-labelledby={`${section.key}-title`}>
      <div className="cta">
        {settings.heartsEnabled ? <HeartsLayer /> : null}
        <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
        <p>{section.subtitle}</p>
        <div id="lead-form-slot" style={{ marginTop: 24 }}>
          <p>{messages.site.leadSoon}</p>
        </div>
      </div>
    </section>
  );
}
