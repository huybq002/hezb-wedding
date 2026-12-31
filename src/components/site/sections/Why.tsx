import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { payloadsOf } from '@/lib/items';
import type { SiteSection } from '@/types/wedding';
import { ItemIcon } from '../ItemIcon';
import { RichTitle } from '../RichTitle';

const statusClass = { ok: 'ok', wait: 'wait', no: 'no' } as const;

export function Why({ section, locale }: { section: SiteSection; locale: Locale }) {
  const messages = getMessages(locale);
  const statusLabel = { ok: messages.site.statusOk, wait: messages.site.statusWait, no: messages.site.statusNo };
  const rows = payloadsOf(section, 'rsvp_row');
  const reasons = payloadsOf(section, 'why');
  return (
    <section className="section band" id={section.key} aria-labelledby={`${section.key}-title`}>
      <div className="wrap why">
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id={`${section.key}-title`} className="serif"><RichTitle text={section.title} /></h2>
          <p className="sub">{section.subtitle}</p>
          <ul>
            {reasons.map((reason, index) => (
              <li key={index}><ItemIcon name={reason.icon} /><div><b>{reason.title}</b><span>{reason.body}</span></div></li>
            ))}
          </ul>
        </div>
        <div className="why-visual" aria-hidden="true">
        <div className="why-photo" />
        <div className="rsvp">
          <div style={{ fontWeight: 800, marginBottom: 6 }}>{messages.site.rsvpTitle}</div>
          {(rows.length > 0 ? rows : [{ guest: messages.demo.guestOne, status: 'ok' as const, note: '' }, { guest: messages.demo.guestTwo, status: 'no' as const, note: '' }]).map((row, index) => (
            <div className="row" key={index}><span>{row.guest}</span><span className={`pill ${statusClass[row.status]}`}>{statusLabel[row.status]}</span></div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
