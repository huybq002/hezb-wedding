import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { formatPlanPrice } from '@/lib/pricing';
import { payloadsOf } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { RichTitle } from '../RichTitle';

export function Plans({ section, locale }: { section: SiteSection; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <section className="section" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap center">
        {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
        <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
        <p className="sub">{section.subtitle}</p>
        <div className="plans">
          {payloadsOf(section, 'plan').map((plan, index) => (
            <div className={`card plan${plan.highlighted ? ' hl' : ''}`} key={index}>
              <h3>{plan.name}{plan.badge ? <span className="badge">{plan.badge}</span> : null}</h3>
              <div className="price">{formatPlanPrice(plan, locale)}</div>
              {plan.duration ? <p className="dur">{plan.duration}</p> : null}
              <ul>{plan.features.map((feature, featureIndex) => <li key={featureIndex}>{feature}</li>)}</ul>
              <a className="btn sm" href="#contact">{messages.site.consult}</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
