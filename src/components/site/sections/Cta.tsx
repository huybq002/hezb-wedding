import { Suspense } from 'react';
import type { Locale } from '@/i18n/routing';
import type { SiteSection, SiteSettings, TemplateView } from '@/types/wedding';
import { HeartsLayer } from '../HeartsLayer';
import { LeadForm } from '../LeadForm';
import { RichTitle } from '../RichTitle';

export function Cta({ section, settings, locale, templates }: { section: SiteSection; settings: SiteSettings; locale: Locale; templates: TemplateView[] }) {
  return (
    <section className="section" id="contact" aria-labelledby={`${section.key}-title`}>
      <div className="cta">
        {settings.heartsEnabled ? <HeartsLayer /> : null}
        <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
        <p>{section.subtitle}</p>
        <div id="lead-form-slot">
          <Suspense fallback={null}><LeadForm locale={locale} templates={templates.map((template) => ({ slug: template.slug, name: template.name }))} /></Suspense>
        </div>
      </div>
    </section>
  );
}
