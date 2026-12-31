import { storageHost } from '@/lib/site-env';
import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';
import type { SiteSection, TemplateView } from '@/types/wedding';
import { RichTitle } from '../RichTitle';
import { TemplateRail } from '../TemplateRail';

export function PopularTemplates({ section, templates, locale }: { section: SiteSection; templates: TemplateView[]; locale: Locale }) {
  const messages = getMessages(locale);
  const categories = new Map<string, string>();
  for (const template of templates) if (template.category) categories.set(template.category.slug, template.category.name);
  return (
    <section className="section band" id="templates" aria-labelledby={`${section.key}-title`}>
      <div className="wrap">
        <div>
          {section.eyebrow ? <span className="eyebrow">♥ {section.eyebrow}</span> : null}
          <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
          <p className="sub">{section.subtitle}</p>
        </div>
        <TemplateRail
          locale={locale}
          storageHost={storageHost()}
          labels={{ portrait: messages.site.portrait, landscape: messages.site.landscape, switchLabel: messages.site.frameSwitch, more: messages.site.moreTemplates, views: messages.site.views }}
          moreHref={withLocale(locale, '/templates')}
          items={templates.map((template) => ({ slug: template.slug, name: template.name, htmlPortrait: (template.tags.includes('photo') || !template.thumbnailUrl) ? template.htmlPortrait : null, htmlLandscape: (template.tags.includes('photo') || !template.thumbnailUrl) ? template.htmlLandscape : null, thumbnailUrl: template.thumbnailUrl, views: template.views, href: withLocale(locale, `/templates/${template.slug}`) }))}
        />
        <ul className="chips">
          {[...categories].map(([slug, name]) => <li key={slug}><a href={`${withLocale(locale, '/templates')}?category=${slug}`}>{name}</a></li>)}
        </ul>
      </div>
    </section>
  );
}
