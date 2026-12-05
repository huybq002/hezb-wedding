import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { payloadsOf, withLocale } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { ItemIcon } from '../ItemIcon';
import { RichTitle } from '../RichTitle';

export function Products({ section, locale }: { section: SiteSection; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <section className="section" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap">
        <div className="center">
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
          <p className="sub">{section.subtitle}</p>
        </div>
        <div className="cards">
          {payloadsOf(section, 'product').map((product, index) => (
            <div className="card" key={index}>
              <ItemIcon name={product.icon} />
              <h3>{product.title}{product.badge ? <span className="badge">{product.badge}</span> : null}</h3>
              <p>{product.body}</p>
              {product.link ? <a className="more" href={withLocale(locale, product.link)}>{messages.site.openTemplate} →</a> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
