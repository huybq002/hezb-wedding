'use client';

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteItem, reorderItem, saveItem } from '@/lib/actions/items';
import type { AdminItem } from '@/lib/queries/admin';
import { itemIcons } from '@/lib/validators/items';
import type { ItemKind } from '@/types/wedding';
import { LocalizedField } from './LocalizedField';
import { confirmDialog } from '@/lib/confirm-dialog';

type FieldKind = 'text' | 'long' | 'icon' | 'link' | 'url' | 'status' | 'bool' | 'list' | 'number';
type Field = { name: string; kind: FieldKind; localized?: boolean };

/** One form definition per item kind. The same shapes are validated server-side by parseItemPayload. */
export const itemSpecs: Record<ItemKind, Field[]> = {
  hero_point: [{ name: 'text', kind: 'text', localized: true }],
  product: [{ name: 'title', kind: 'text', localized: true }, { name: 'body', kind: 'long', localized: true }, { name: 'icon', kind: 'icon' }, { name: 'link', kind: 'link' }, { name: 'imageUrl', kind: 'url' }, { name: 'badge', kind: 'text', localized: true }],
  step: [{ name: 'title', kind: 'text', localized: true }, { name: 'body', kind: 'long', localized: true }, { name: 'icon', kind: 'icon' }, { name: 'tagLabel', kind: 'text', localized: true }],
  why: [{ name: 'title', kind: 'text', localized: true }, { name: 'body', kind: 'long', localized: true }, { name: 'icon', kind: 'icon' }],
  rsvp_row: [{ name: 'guest', kind: 'text', localized: true }, { name: 'status', kind: 'status' }, { name: 'note', kind: 'text', localized: true }],
  testimonial: [{ name: 'name', kind: 'text', localized: true }, { name: 'quote', kind: 'long', localized: true }, { name: 'avatarUrl', kind: 'url' }],
  faq: [{ name: 'question', kind: 'text', localized: true }, { name: 'answer', kind: 'long', localized: true }],
  plan: [{ name: 'name', kind: 'text', localized: true }, { name: 'amountVnd', kind: 'number' }, { name: 'priceFrom', kind: 'bool' }, { name: 'price', kind: 'text', localized: true }, { name: 'duration', kind: 'text', localized: true }, { name: 'features', kind: 'list', localized: true }, { name: 'highlighted', kind: 'bool' }, { name: 'badge', kind: 'text', localized: true }],
};

type Loc = { vi: string; en: string };
type Payload = Record<string, unknown>;

function emptyPayload(kind: ItemKind): Payload {
  const payload: Payload = {};
  for (const field of itemSpecs[kind]) {
    if (field.kind === 'icon') payload[field.name] = itemIcons[0];
    else if (field.kind === 'status') payload[field.name] = 'ok';
    else if (field.kind === 'bool') payload[field.name] = false;
    else if (field.kind === 'list') payload[field.name] = [];
    else if (field.kind === 'number') payload[field.name] = null;
    else if (field.localized) payload[field.name] = { vi: '', en: '' };
    else payload[field.name] = '';
  }
  return payload;
}

export type ItemLabels = {
  kinds: Record<string, string>; fields: Record<string, string>; add: string; edit: string; save: string; saving: string; cancel: string; remove: string; moveUp: string; moveDown: string;
  published: string; hidden: string; confirmDelete: string; empty: string; listHint: string; statuses: Record<string, string>; icons: Record<string, string>;
};

function summary(kind: ItemKind, payload: Payload): string {
  const first = itemSpecs[kind].find((field) => field.localized && field.kind !== 'list');
  const value = first ? (payload[first.name] as Loc | undefined) : undefined;
  return value?.vi ?? '';
}

function ItemForm({ sectionId, kind, item, nextOrder, labels, onDone }: { sectionId: string; kind: ItemKind; item: AdminItem | null; nextOrder: number; labels: ItemLabels; onDone: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [payload, setPayload] = useState<Payload>(() => ({ ...emptyPayload(kind), ...(item?.payload ?? {}) }));
  const [published, setPublished] = useState(item?.isPublished ?? true);
  const [error, setError] = useState('');

  function set(name: string, value: unknown) {
    setPayload((current) => ({ ...current, [name]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    startTransition(async () => {
      const result = await saveItem({ sectionId, kind, sortOrder: item?.sortOrder ?? nextOrder, isPublished: published, payload }, item?.id);
      if (!result.ok) { setError(result.message); return; }
      router.refresh();
      onDone();
    });
  }

  return (
    <form className="item-form" onSubmit={submit} noValidate>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {itemSpecs[kind].map((field) => {
        const label = labels.fields[field.name] ?? field.name;
        const value = payload[field.name];
        if (field.kind === 'list') {
          const rows = (value as Loc[]) ?? [];
          const vi = rows.map((row) => row.vi).join(String.fromCharCode(10));
          const en = rows.map((row) => row.en).join(String.fromCharCode(10));
          const rebuild = (nextVi: string, nextEn: string) => {
            const viLines = nextVi.split(String.fromCharCode(10));
            const enLines = nextEn.split(String.fromCharCode(10));
            set(field.name, viLines.map((line, index) => ({ vi: line, en: enLines[index] ?? '' })).filter((row) => row.vi.trim() !== ''));
          };
          return (
            <fieldset className="loc-field" key={field.name}>
              <legend>{label} <span className="muted">({labels.listHint})</span></legend>
              <div className="loc-row"><label htmlFor={`f-${field.name}-vi`}>VI</label><textarea id={`f-${field.name}-vi`} rows={4} defaultValue={vi} onBlur={(event) => rebuild(event.target.value, en)} /></div>
              <div className="loc-row"><label htmlFor={`f-${field.name}-en`}>EN</label><textarea id={`f-${field.name}-en`} rows={4} defaultValue={en} onBlur={(event) => rebuild(vi, event.target.value)} /></div>
            </fieldset>
          );
        }
        if (field.localized) return <LocalizedField key={field.name} label={label} value={(value as Loc) ?? { vi: '', en: '' }} onChange={(next) => set(field.name, next)} long={field.kind === 'long'} />;
        if (field.kind === 'icon') return (
          <div className="form-field" key={field.name}><label htmlFor={`f-${field.name}`}>{label}</label>
            <select id={`f-${field.name}`} value={String(value)} onChange={(event) => set(field.name, event.target.value)}>{itemIcons.map((icon) => <option key={icon} value={icon}>{labels.icons[icon] ?? icon}</option>)}</select></div>
        );
        if (field.kind === 'status') return (
          <div className="form-field" key={field.name}><label htmlFor={`f-${field.name}`}>{label}</label>
            <select id={`f-${field.name}`} value={String(value)} onChange={(event) => set(field.name, event.target.value)}>{['ok', 'wait', 'no'].map((status) => <option key={status} value={status}>{labels.statuses[status]}</option>)}</select></div>
        );
        if (field.kind === 'bool') return <label className="admin-check" key={field.name}><input type="checkbox" checked={Boolean(value)} onChange={(event) => set(field.name, event.target.checked)} />{label}</label>;
        if (field.kind === 'number') return <div className="form-field" key={field.name}><label htmlFor={`f-${field.name}`}>{label}</label><input id={`f-${field.name}`} type="number" min={0} max={999999999999} step={1} value={typeof value === 'number' ? value : ''} onChange={(event) => set(field.name, event.target.value === '' ? null : event.target.valueAsNumber)} /></div>;
        return <div className="form-field" key={field.name}><label htmlFor={`f-${field.name}`}>{label}</label><input id={`f-${field.name}`} value={String(value ?? '')} onChange={(event) => set(field.name, event.target.value)} /></div>;
      })}
      <label className="admin-check"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />{labels.published}</label>
      <div className="admin-actions">
        <button className="btn primary sm" type="submit" disabled={pending}>{pending ? labels.saving : labels.save}</button>
        <button className="btn sm" type="button" onClick={onDone}>{labels.cancel}</button>
      </div>
    </form>
  );
}

export function ItemEditor({ sectionId, kinds, items, labels }: { sectionId: string; kinds: ItemKind[]; items: AdminItem[]; labels: ItemLabels }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<{ kind: ItemKind; item: AdminItem | null } | null>(null);
  const [error, setError] = useState('');

  function run(action: () => Promise<{ ok: true } | { ok: false; message: string }>) {
    setError('');
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  return (
    <div className="item-editor">
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {kinds.map((kind) => {
        const rows = items.filter((item) => item.kind === kind).sort((a, b) => a.sortOrder - b.sortOrder);
        return (
          <section key={kind} aria-label={labels.kinds[kind]}>
            <div className="admin-topline"><h3>{labels.kinds[kind]}</h3><button type="button" className="btn sm" onClick={() => setEditing({ kind, item: null })}><Plus size={14} /> {labels.add}</button></div>
            {rows.length === 0 ? <p className="muted">{labels.empty}</p> : (
              <ul className="item-list">
                {rows.map((item) => (
                  <li key={item.id}>
                    <span>{summary(kind, item.payload) || '-'}{item.isPublished ? '' : <em className="muted"> ({labels.hidden})</em>}</span>
                    <span className="admin-actions">
                      <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveUp}: ${summary(kind, item.payload)}`} onClick={() => run(() => reorderItem(item.id, 'up'))}><ArrowUp size={14} /></button>
                      <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveDown}: ${summary(kind, item.payload)}`} onClick={() => run(() => reorderItem(item.id, 'down'))}><ArrowDown size={14} /></button>
                      <button type="button" className="btn sm" aria-label={`${labels.edit}: ${summary(kind, item.payload)}`} onClick={() => setEditing({ kind, item })}><Pencil size={14} /></button>
                      <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.remove}: ${summary(kind, item.payload)}`} onClick={async () => { if (await confirmDialog(labels.confirmDelete.replace('{name}', summary(kind, item.payload)))) run(() => deleteItem(item.id)); }}><Trash2 size={14} /></button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {editing?.kind === kind ? <ItemForm key={editing.item?.id ?? 'new'} sectionId={sectionId} kind={kind} item={editing.item} nextOrder={(rows.length + 1) * 10} labels={labels} onDone={() => setEditing(null)} /> : null}
          </section>
        );
      })}
    </div>
  );
}
