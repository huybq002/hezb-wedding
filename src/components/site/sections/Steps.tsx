import { payloadsOf } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { ItemIcon } from '../ItemIcon';
import { RichTitle } from '../RichTitle';

export function Steps({ section }: { section: SiteSection }) {
  return (
    <section className="section" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap">
        <div className="center">
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
          <p className="sub">{section.subtitle}</p>
        </div>
        <ol className="steps">
          {payloadsOf(section, 'step').map((step, index) => (
            <li className="card step" key={index}>
              {step.tagLabel ? <span className="tag">{step.tagLabel}</span> : null}
              <ItemIcon name={step.icon} />
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
