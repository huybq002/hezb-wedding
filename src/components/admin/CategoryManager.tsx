'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteCategory, reorderCategory, saveCategory } from '@/lib/actions/categories';
import type { AdminCategory } from '@/lib/queries/admin';
import { confirmDialog } from '@/lib/confirm-dialog';

type Labels = { slug: string; nameVi: string; nameEn: string; add: string; save: string; remove: string; moveUp: string; moveDown: string; confirmDelete: string; empty: string; caption: string };

function Row({ category, count, labels, onDone }: { category: AdminCategory | null; count: number; labels: Labels; onDone: (message: string) => void }) {
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [vi, setVi] = useState(category?.name.vi ?? '');
  const [en, setEn] = useState(category?.name.en ?? '');
  const [pending, startTransition] = useTransition();
  const id = category?.id ?? 'new';
  function save() {
    startTransition(async () => {
      const result = await saveCategory({ slug, name: { vi, en }, sortOrder: category?.sortOrder ?? count * 10 }, category?.id);
      if (result.ok && !category) { setSlug(''); setVi(''); setEn(''); }
      onDone(result.ok ? '' : result.message);
    });
  }
  return (
    <tr>
      <td><label className="sr-only" htmlFor={`cat-slug-${id}`}>{labels.slug}</label><input id={`cat-slug-${id}`} value={slug} onChange={(event) => setSlug(event.target.value)} placeholder={labels.slug} /></td>
      <td><label className="sr-only" htmlFor={`cat-vi-${id}`}>{labels.nameVi}</label><input id={`cat-vi-${id}`} value={vi} onChange={(event) => setVi(event.target.value)} placeholder={labels.nameVi} /></td>
      <td><label className="sr-only" htmlFor={`cat-en-${id}`}>{labels.nameEn}</label><input id={`cat-en-${id}`} value={en} onChange={(event) => setEn(event.target.value)} placeholder={labels.nameEn} /></td>
      <td><button className="btn sm primary" type="button" disabled={pending} onClick={save}>{category ? labels.save : labels.add}</button></td>
    </tr>
  );
}

export function CategoryManager({ categories, labels }: { categories: AdminCategory[]; labels: Labels }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function done(message: string) {
    setError(message);
    router.refresh();
  }
  function run(action: () => Promise<{ ok: true } | { ok: false; message: string }>) {
    startTransition(async () => {
      const result = await action();
      done(result.ok ? '' : result.message);
    });
  }

  return (
    <>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <caption className="sr-only">{labels.caption}</caption>
          <thead><tr><th>{labels.slug}</th><th>{labels.nameVi}</th><th>{labels.nameEn}</th><th /></tr></thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td colSpan={4}>
                  <table className="admin-inline"><tbody>
                    <Row category={category} count={categories.length} labels={labels} onDone={done} />
                    <tr><td colSpan={4}>
                      <div className="admin-actions">
                        <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.moveUp} ${category.name.vi}`} onClick={() => run(() => reorderCategory(category.id, 'up'))}><ArrowUp size={14} /></button>
                        <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.moveDown} ${category.name.vi}`} onClick={() => run(() => reorderCategory(category.id, 'down'))}><ArrowDown size={14} /></button>
                        <button className="btn sm" type="button" disabled={pending} aria-label={`${labels.remove} ${category.name.vi}`} onClick={async () => { if (await confirmDialog(labels.confirmDelete.replace('{name}', category.name.vi))) run(() => deleteCategory(category.id)); }}><Trash2 size={14} /></button>
                      </div>
                    </td></tr>
                  </tbody></table>
                </td>
              </tr>
            ))}
            <Row category={null} count={categories.length} labels={labels} onDone={done} />
          </tbody>
        </table>
      </div>
      {categories.length === 0 ? <p role="status">{labels.empty}</p> : null}
    </>
  );
}
