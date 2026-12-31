import { Fragment } from 'react';
import type { Season } from '@/lib/seasons';
import type { Locale } from '@/i18n/routing';
import type { SiteSection, SiteSettings, TemplateView } from '@/types/wedding';
import { AiAlbumPromo } from './sections/AiAlbumPromo';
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
  const after = sections.find((section) => section.kind === 'popular_templates')
    ?? sections.find((section) => section.kind === 'products')
    ?? sections.find((section) => section.kind === 'hero');

  function render(section: SiteSection) {
    switch (section.kind) {
      case 'hero': return <Hero section={section} settings={settings} locale={locale} previewSeason={previewSeason} featured={templates.find((template) => template.isFeatured) ?? templates[0]} />;
      case 'products': return <Products section={section} locale={locale} />;
      case 'popular_templates': return <PopularTemplates section={section} templates={templates} locale={locale} />;
      case 'steps': return <Steps section={section} />;
      case 'why': return <Why section={section} locale={locale} />;
      case 'plans': return <Plans section={section} locale={locale} />;
      case 'faq': return <Faq section={section} />;
      case 'cta': return <Cta section={section} settings={settings} locale={locale} templates={templates} />;
    }
  }

  return (
    <>
      {!after ? <AiAlbumPromo locale={locale} /> : null}
      {sections.map((section) => (
        <Fragment key={section.id}>
          {render(section)}
          {after === section ? <AiAlbumPromo locale={locale} /> : null}
        </Fragment>
      ))}
    </>
  );
}
