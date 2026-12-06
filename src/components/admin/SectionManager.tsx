'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { reorderSection, saveSection } from '@/lib/actions/sections';
import type { AdminSection } from '@/lib/queries/admin';
import type { ItemKind, SectionKind } from '@/types/wedding';
import { ItemEditor, type ItemLabels } from './ItemEditor';
import { LocalizedField } from './LocalizedField';

const sectionItemKinds: Record<SectionKind, ItemKind[]> = {
  hero: ['hero_point'], products: ['product'], popular_templates: [], steps: ['step'], why: ['why', 'rsvp_row'], plans: ['plan'], faq: ['faq'], cta: [],
};

type Labels = {
  sectionKinds: Record<string, string>; enabled: string; moveUp: string; moveDown: string; eyebrow: string; title: string; subtitle: string;
  highlightHint: string; save: string; saving: string; saved: string; empty: string; items: ItemLabels;
};

function SectionForm({ section, labels }: { section: AdminSection; labels: Labels }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [eyebrow, setEyebrow] = useState(section.eyebrow);
  const [title, setTitle] = useState(section.title);
  const [subtitle, setSubtitle] = useState(section.subtitle);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await saveSection({ key: section.key, kind: section.kind, enabled: section.enabled, sortOrder: section.sortOrder, eyebrow, title, subtitle }, section.id);
      setFailed(!result.ok);
      setMessage(result.ok ? labels.saved : result.message);
      if (result.ok) router.refresh();
    });
  }

  return (
    <form className="item-form" onSubmit={submit} noValidate>
      {message ? <p className={failed ? 'field-error' : 'form-success'} role={failed ? 'alert' : 'status'}>{message}</p> : null}
      <LocalizedField label={labels.eyebrow} value={eyebrow} onChange={setEyebrow} />
      <LocalizedField label={labels.title} value={title} onChange={setTitle} />
      <p className="muted">{labels.highlightHint}</p>
      <LocalizedField label={labels.subtitle} value={subtitle} onChange={setSubtitle} long />
      <div className="admin-actions"><button className="btn primary sm" type="submit" disabled={pending}>{pending ? labels.saving : labels.save}</button></div>
    </form>
  );
}

export function SectionManager({ sections, labels, only }: { sections: AdminSection[]; labels: Labels; only?: SectionKind }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const visible = only ? sections.filter((section) => section.kind === only) : sections;

  function run(action: () => Promise<{ ok: true } | { ok: false; message: string }>) {
    setError('');
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  function toggle(section: AdminSection, enabled: boolean) {
    run(() => saveSection({ key: section.key, kind: section.kind, enabled, sortOrder: section.sortOrder, eyebrow: section.eyebrow, title: section.title, subtitle: section.subtitle }, section.id));
  }

  if (visible.length === 0) return <p role="status">{labels.empty}</p>;
  return (
    <div className="section-manager">
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {visible.map((section) => (
        <details key={section.id} className="section-card" open={Boolean(only)}>
          <summary>
            <strong>{section.title.vi || section.key}</strong> <span className="muted">{labels.sectionKinds[section.kind]}</span>
          </summary>
          <div className="admin-actions section-tools">
            <label className="admin-check"><input type="checkbox" checked={section.enabled} disabled={pending} onChange={(event) => toggle(section, event.target.checked)} />{labels.enabled}</label>
            {only ? null : (
              <>
                <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveUp}: ${section.title.vi}`} onClick={() => run(() => reorderSection(section.id, 'up'))}><ArrowUp size={14} /></button>
                <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveDown}: ${section.title.vi}`} onClick={() => run(() => reorderSection(section.id, 'down'))}><ArrowDown size={14} /></button>
              </>
            )}
          </div>
          {only ? null : <SectionForm section={section} labels={labels} />}
          {sectionItemKinds[section.kind].length > 0 ? <ItemEditor sectionId={section.id} kinds={sectionItemKinds[section.kind]} items={section.items} labels={labels.items} /> : null}
        </details>
      ))}
    </div>
  );
}
