'use client';

import { useId } from 'react';
import type { LocalizedText } from '@/lib/i18n-content';

type Props = { label: string; value: LocalizedText; onChange: (value: LocalizedText) => void; long?: boolean; viLabel?: string; enLabel?: string };

/** Vietnamese (required) and English (falls back to Vietnamese when empty) inputs for one field. */
export function LocalizedField({ label, value, onChange, long = false, viLabel = 'VI', enLabel = 'EN' }: Props) {
  const id = useId();
  const Control = long ? 'textarea' : 'input';
  return (
    <fieldset className="loc-field">
      <legend>{label}</legend>
      <div className="loc-row"><label htmlFor={`${id}-vi`}>{viLabel}</label><Control id={`${id}-vi`} value={value.vi} onChange={(event) => onChange({ ...value, vi: event.target.value })} {...(long ? { rows: 3 } : {})} /></div>
      <div className="loc-row"><label htmlFor={`${id}-en`}>{enLabel}</label><Control id={`${id}-en`} value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} {...(long ? { rows: 3 } : {})} /></div>
    </fieldset>
  );
}
