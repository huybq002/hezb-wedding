import { ArrowUpRight } from 'lucide-react';
import { TemplatePoster } from './TemplatePoster';
import { storageHost } from '@/lib/site-env';
import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { formatCount } from '@/lib/counters';
import { withLocale } from '@/lib/items';
import type { TemplateView } from '@/types/wedding';

export function TemplateGrid({ templates, locale }: { templates: TemplateView[]; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <ul className="tgrid">
      {templates.map((template) => (
        <li key={template.slug} className="tpl">
          <a href={withLocale(locale, `/templates/${template.slug}`)}>
            <div className="shot">
              {(template.tags.includes('photo') || !template.thumbnailUrl) && template.htmlPortrait ? (
                <TemplatePoster html={template.htmlPortrait} mode="portrait" storageHost={storageHost()} thumbnailUrl={template.thumbnailUrl} />
              ) : template.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={template.thumbnailUrl} alt="" loading="lazy" />
              ) : (
                <span className="n">{template.name}</span>
              )}
            </div>
            <div className="meta"><b>{template.name}</b><span>{template.views < 10 ? template.views : formatCount(template.views, locale)} {messages.site.views}</span></div>
            <span className="template-open">{messages.site.openTemplate} <span className="template-open-icon"><ArrowUpRight size={17} aria-hidden="true" /></span></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
