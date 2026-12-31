import type { Season } from '@/lib/seasons';
import type { Locale } from '@/i18n/routing';
import type { SiteSection, SiteSettings, TemplateView } from '@/types/wedding';
import { Cta } from './sections/Cta';
import { Faq } from './sections/Faq';
import { Hero } from './sections/Hero';
import { PopularTemplates } from './sections/PopularTemplates';
import { Plans } from './sections/Plans';
import { Products } from './sections/Products';
import { Steps } from './sections/Steps';
import { Why } from './sections/Why';

type SectionRendererProps = { sections: SiteSection[]; templates: TemplateView[]; settings: SiteSettings; locale: Locale; previewSeason?: Season };

/** Picks the component for each section kind; the order and visibility come from data. */
export function SectionRenderer({ sections, templates, settings, locale, previewSeason }: SectionRendererProps) {
  return (
    <>
      {sections.map((section) => {
        switch (section.kind) {
          case 'hero': return <Hero key={section.id} section={section} settings={settings} locale={locale} previewSeason={previewSeason} featured={templates.find((template) => template.isFeatured) ?? templates[0]} />;
          case 'products': return <Products key={section.id} section={section} locale={locale} />;
          case 'popular_templates': return <PopularTemplates key={section.id} section={section} templates={templates} locale={locale} />;
          case 'steps': return <Steps key={section.id} section={section} />;
          case 'why': return <Why key={section.id} section={section} locale={locale} />;
          case 'plans': return <Plans key={section.id} section={section} locale={locale} />;
          case 'faq': return <Faq key={section.id} section={section} />;
          case 'cta': return <Cta key={section.id} section={section} settings={settings} locale={locale} templates={templates} />;
        }
      })}
    </>
  );
}
