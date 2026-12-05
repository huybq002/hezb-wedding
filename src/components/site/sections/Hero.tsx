import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { payloadsOf } from '@/lib/items';
import type { SiteSection, SiteSettings } from '@/types/wedding';
import { DeviceFrames } from '../DeviceFrames';
import { HeartsLayer } from '../HeartsLayer';
import { RichTitle } from '../RichTitle';

export function Hero({ section, settings, locale }: { section: SiteSection; settings: SiteSettings; locale: Locale }) {
  const messages = getMessages(locale);
  const points = payloadsOf(section, 'hero_point');
  return (
    <header className="hero" id={section.key}>
      {settings.heartsEnabled ? <HeartsLayer /> : null}
      <div className="wrap grid">
        <div>
          {section.eyebrow ? <span className="chip">♥ {section.eyebrow}</span> : null}
          <h1 className="serif"><RichTitle text={section.title} /></h1>
          <p className="lead">{section.subtitle}</p>
          <div className="ctas">
            <a className="btn primary" href="#contact">{messages.site.consultFree} →</a>
            <a className="btn" href="#templates">{messages.site.viewTemplates}</a>
          </div>
          <ul className="ticks">{points.map((point, index) => <li key={index}>{point.text}</li>)}</ul>
        </div>
        <DeviceFrames mode="portrait" locale={locale} showEnvelope={settings.envelopeEnabled} heroImageUrl={settings.heroImageUrl} />
      </div>
    </header>
  );
}
