'use client';

import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteTemplate, reorderTemplate, toggleTemplate } from '@/lib/actions/templates';
import type { AdminTemplate } from '@/lib/queries/admin';
import { confirmDialog } from '@/lib/confirm-dialog';

type Labels = { caption: string; name: string; published: string; featured: string; stats: string; actions: string; edit: string; remove: string; moveUp: string; moveDown: string; confirmDelete: string; empty: string };

export function TemplateTable({ templates, labels }: { templates: AdminTemplate[]; labels: Labels }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function run(action: () => Promise<{ ok: true } | { ok: false; message: string }>) {
    setError('');
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  if (templates.length === 0) return <p role="status">{labels.empty}</p>;
  return (
    <>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <caption className="sr-only">{labels.caption}</caption>
          <thead><tr><th>{labels.name}</th><th>{labels.published}</th><th>{labels.featured}</th><th>{labels.stats}</th><th><span className="sr-only">{labels.actions}</span></th></tr></thead>
          <tbody>
            {templates.map((template) => (
              <tr key={template.id}>
                <td><strong>{template.name.vi}</strong><br /><span className="muted">{template.slug}</span></td>
                <td><label className="sr-only" htmlFor={`pub-${template.id}`}>{labels.published} {template.name.vi}</label><input id={`pub-${template.id}`} type="checkbox" checked={template.isPublished} disabled={pending} onChange={(event) => run(() => toggleTemplate(template.id, 'is_published', event.target.checked))} /></td>
                <td><label className="sr-only" htmlFor={`feat-${template.id}`}>{labels.featured} {template.name.vi}</label><input id={`feat-${template.id}`} type="checkbox" checked={template.isFeatured} disabled={pending} onChange={(event) => run(() => toggleTemplate(template.id, 'is_featured', event.target.checked))} /></td>
                <td>{template.views} / {template.likes}</td>
                <td>
                  <div className="admin-actions">
                    <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.moveUp} ${template.name.vi}`} onClick={() => run(() => reorderTemplate(template.id, 'up'))}><ArrowUp size={14} /></button>
                    <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.moveDown} ${template.name.vi}`} onClick={() => run(() => reorderTemplate(template.id, 'down'))}><ArrowDown size={14} /></button>
                    <Link className="btn sm" href={`/admin/templates/${template.id}`} aria-label={`${labels.edit} ${template.name.vi}`}><Pencil size={14} /></Link>
                    <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.remove} ${template.name.vi}`} onClick={async () => { if (await confirmDialog(labels.confirmDelete.replace('{name}', template.name.vi))) run(() => deleteTemplate(template.id)); }}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
