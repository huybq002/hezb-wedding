import { payloadsOf } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { RichTitle } from '../RichTitle';

export function Faq({ section }: { section: SiteSection }) {
  return (
    <section className="section band" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap center">
        {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
        <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
        <div className="faq">
          {payloadsOf(section, 'faq').map((entry, index) => (
            <details key={index} open={index === 0}><summary>{entry.question}</summary><p>{entry.answer}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
