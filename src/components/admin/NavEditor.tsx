'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteNavLink, reorderNavLink, saveNavLink } from '@/lib/actions/nav';
import type { AdminNavLink } from '@/lib/queries/admin';
import type { NavGroup } from '@/types/wedding';
import { confirmDialog } from '@/lib/confirm-dialog';

const groups: NavGroup[] = ['header', 'footer_explore', 'footer_support', 'footer_occasions'];

type Labels = { groups: Record<string, string>; labelVi: string; labelEn: string; href: string; enabled: string; save: string; add: string; remove: string; moveUp: string; moveDown: string; confirmDelete: string; empty: string };

function LinkRow({ link, group, nextOrder, labels, onError }: { link: AdminNavLink | null; group: NavGroup; nextOrder: number; labels: Labels; onError: (message: string) => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [vi, setVi] = useState(link?.label.vi ?? '');
  const [en, setEn] = useState(link?.label.en ?? '');
  const [href, setHref] = useState(link?.href ?? '');
  const [enabled, setEnabled] = useState(link?.enabled ?? true);
  const id = link?.id ?? `new-${group}`;

  function run(action: () => Promise<{ ok: true } | { ok: false; message: string }>, reset = false) {
    startTransition(async () => {
      const result = await action();
      onError(result.ok ? '' : result.message);
      if (result.ok && reset) { setVi(''); setEn(''); setHref(''); }
      router.refresh();
    });
  }

  return (
    <li className="nav-row">
      <label className="sr-only" htmlFor={`nl-vi-${id}`}>{labels.labelVi}</label><input id={`nl-vi-${id}`} value={vi} placeholder={labels.labelVi} onChange={(event) => setVi(event.target.value)} />
      <label className="sr-only" htmlFor={`nl-en-${id}`}>{labels.labelEn}</label><input id={`nl-en-${id}`} value={en} placeholder={labels.labelEn} onChange={(event) => setEn(event.target.value)} />
      <label className="sr-only" htmlFor={`nl-href-${id}`}>{labels.href}</label><input id={`nl-href-${id}`} value={href} placeholder={labels.href} onChange={(event) => setHref(event.target.value)} />
      <label className="admin-check"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />{labels.enabled}</label>
      <span className="admin-actions">
        <button type="button" className="btn sm primary" disabled={pending} onClick={() => run(() => saveNavLink({ group, label: { vi, en }, href, sortOrder: link?.sortOrder ?? nextOrder, enabled }, link?.id), !link)}>{link ? labels.save : labels.add}</button>
        {link ? (
          <>
            <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveUp}: ${link.label.vi}`} onClick={() => run(() => reorderNavLink(link.id, 'up'))}><ArrowUp size={14} /></button>
            <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.moveDown}: ${link.label.vi}`} onClick={() => run(() => reorderNavLink(link.id, 'down'))}><ArrowDown size={14} /></button>
            <button type="button" className="btn sm" disabled={pending} aria-label={`${labels.remove}: ${link.label.vi}`} onClick={async () => { if (await confirmDialog(labels.confirmDelete.replace('{name}', link.label.vi))) run(() => deleteNavLink(link.id)); }}><Trash2 size={14} /></button>
          </>
        ) : null}
      </span>
    </li>
  );
}

export function NavEditor({ links, labels }: { links: AdminNavLink[]; labels: Labels }) {
  const [error, setError] = useState('');
  return (
    <div className="nav-editor">
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {groups.map((group) => {
        const rows = links.filter((link) => link.group === group).sort((a, b) => a.sortOrder - b.sortOrder);
        return (
          <section key={group} aria-label={labels.groups[group]}>
            <h2>{labels.groups[group]}</h2>
            {rows.length === 0 ? <p className="muted">{labels.empty}</p> : null}
            <ul className="nav-list">
              {rows.map((link) => <LinkRow key={link.id} link={link} group={group} nextOrder={0} labels={labels} onError={setError} />)}
              <LinkRow link={null} group={group} nextOrder={(rows.length + 1) * 10} labels={labels} onError={setError} />
            </ul>
          </section>
        );
      })}
    </div>
  );
}
