import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { payloadsOf, withLocale } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { ItemIcon } from '../ItemIcon';
import { RichTitle } from '../RichTitle';

export function Products({ section, locale }: { section: SiteSection; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <section className="section editorial-products" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap">
        <div className="center">
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
          <p className="sub">{section.subtitle}</p>
        </div>
        <div className="cards editorial-cards">
          {payloadsOf(section, 'product').map((product, index) => (
            <div className="card editorial-card" key={index}>
              {product.imageUrl ? <div className="editorial-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.imageUrl} alt="" loading="lazy" />
              </div> : null}
              <div className="editorial-card-copy">
              <ItemIcon name={product.icon} />
              <h3>{product.title}{product.badge ? <span className="badge">{product.badge}</span> : null}</h3>
              <p>{product.body}</p>
              {product.link ? <a className="more" href={withLocale(locale, product.link)}>{product.link.startsWith('#') ? messages.site.consult : messages.site.openTemplate} →</a> : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
