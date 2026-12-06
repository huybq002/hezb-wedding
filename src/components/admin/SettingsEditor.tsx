'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveSettings } from '@/lib/actions/settings';
import type { AdminSettings } from '@/lib/queries/admin';
import { ImageUploader } from './ImageUploader';
import { LocalizedField } from './LocalizedField';
import { useFormGuard } from './use-form-guard';

type Labels = {
  heroImage: string; zalo: string; phone: string; showZalo: string; showPhone: string; hearts: string; envelope: string;
  seoTitle: string; seoDescription: string; copyright: string; save: string; saving: string; saved: string; unsaved: string;
};

export function SettingsEditor({ initial, labels }: { initial: AdminSettings; labels: Labels }) {
  const router = useRouter();
  const guard = useFormGuard();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState(initial);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  function update(patch: Partial<AdminSettings>) {
    setValues((current) => ({ ...current, ...patch }));
    guard.markDirty();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const { theme: _theme, ...rest } = values;
    void _theme;
    startTransition(async () => {
      const result = await saveSettings(rest);
      setFailed(!result.ok);
      setMessage(result.ok ? labels.saved : result.message);
      if (result.ok) { guard.clearDirty(); router.refresh(); }
    });
  }

  return (
    <form ref={guard.formRef} className="admin-form" onSubmit={submit}>
      {guard.dirty ? <p className="admin-dirty" role="status">{labels.unsaved}</p> : null}
      {message ? <p className={failed ? 'field-error' : 'form-success'} role={failed ? 'alert' : 'status'}>{message}</p> : null}
      <ImageUploader bucket="wedding-media" label={labels.heroImage} value={values.heroImageUrl} persistedValue={initial.heroImageUrl} onUploaded={(url) => update({ heroImageUrl: url })} />
      <div className="admin-grid">
        <div className="form-field"><label htmlFor="set-zalo">{labels.zalo}</label><input id="set-zalo" value={values.zaloUrl} placeholder="https://zalo.me/0901234567" onChange={(event) => update({ zaloUrl: event.target.value })} /></div>
        <div className="form-field"><label htmlFor="set-phone">{labels.phone}</label><input id="set-phone" inputMode="tel" value={values.phone} onChange={(event) => update({ phone: event.target.value })} /></div>
      </div>
      <div className="admin-checks">
        <label className="admin-check"><input type="checkbox" checked={values.showZalo} onChange={(event) => update({ showZalo: event.target.checked })} />{labels.showZalo}</label>
        <label className="admin-check"><input type="checkbox" checked={values.showPhone} onChange={(event) => update({ showPhone: event.target.checked })} />{labels.showPhone}</label>
        <label className="admin-check"><input type="checkbox" checked={values.heartsEnabled} onChange={(event) => update({ heartsEnabled: event.target.checked })} />{labels.hearts}</label>
        <label className="admin-check"><input type="checkbox" checked={values.envelopeEnabled} onChange={(event) => update({ envelopeEnabled: event.target.checked })} />{labels.envelope}</label>
      </div>
      <LocalizedField label={labels.seoTitle} value={values.seoTitle} onChange={(value) => update({ seoTitle: value })} />
      <LocalizedField label={labels.seoDescription} value={values.seoDescription} onChange={(value) => update({ seoDescription: value })} long />
      <LocalizedField label={labels.copyright} value={values.copyright} onChange={(value) => update({ copyright: value })} />
      <div className="admin-actions"><button className="btn primary" type="submit" disabled={pending}>{pending ? labels.saving : labels.save}</button></div>
    </form>
  );
}
