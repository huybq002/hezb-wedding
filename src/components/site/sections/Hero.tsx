import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { payloadsOf } from '@/lib/items';
import { resolveSeason, seasonSettings, resolveSeasonImage } from '@/lib/seasons';
import type { Season } from '@/lib/seasons';
import { SeasonLayer } from '../SeasonLayer';
import { storageHost } from '@/lib/site-env';
import type { SiteSection, SiteSettings, TemplateView } from '@/types/wedding';
import { DeviceFrames } from '../DeviceFrames';
import { HeartsLayer } from '../HeartsLayer';
import { RichTitle } from '../RichTitle';

export function Hero({ section, settings, locale, featured, previewSeason }: { section: SiteSection; settings: SiteSettings; locale: Locale; featured?: TemplateView; previewSeason?: Season }) {
  const messages = getMessages(locale);
  const points = payloadsOf(section, 'hero_point');
  const appearance = seasonSettings(settings.theme);
  const season = previewSeason ?? resolveSeason(appearance.seasonMode);
  return (
    <header className="hero seasonal-hero" id={section.key} data-season={season} data-season-palette={appearance.seasonPalette}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hero-backdrop" src={resolveSeasonImage(season, settings.theme, settings.heroImageUrl)} alt="" fetchPriority="high" />
      <div className="hero-overlay" aria-hidden="true" />
      {season === 'off' && settings.heartsEnabled ? <HeartsLayer /> : null}
      <SeasonLayer season={season} intensity={appearance.seasonIntensity} />
      <div className="wrap grid">
        <div className="hero-copy">
          {section.eyebrow ? <span className="chip">♥ {section.eyebrow}</span> : null}
          <h1 className="serif"><RichTitle text={section.title} /></h1>
          <p className="lead">{section.subtitle}</p>
          <div className="ctas">
            <a className="btn primary" href="#contact">{messages.site.consultFree} <ArrowRight size={17} aria-hidden="true" /></a>
            <a className="btn" href="#templates">{messages.site.viewTemplates}</a>
          </div>
          <ul className="ticks">{points.map((point, index) => <li key={index}>{point.text}</li>)}</ul>
        </div>
        <div className="hero-visual">
          <div className="hero-devices"><DeviceFrames mode="portrait" portrait={featured?.htmlPortrait} landscape={featured?.htmlLandscape} storageHost={storageHost()} locale={locale} showEnvelope={settings.envelopeEnabled} /></div>
        </div>
      </div>
    </header>
  );
}
