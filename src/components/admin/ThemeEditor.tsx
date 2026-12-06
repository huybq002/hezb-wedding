'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { saveTheme } from '@/lib/actions/settings';
import { checkTheme } from '@/lib/contrast';
import { themePresets, themeToCss } from '@/lib/theme';
import type { ThemeTokens } from '@/types/wedding';
import { useFormGuard } from './use-form-guard';

type Labels = {
  presets: string; colors: Record<string, string>; radius: string; preview: string; previewHeading: string; previewButton: string; previewBody: string;
  contrastTitle: string; acknowledge: string; save: string; saving: string; saved: string; unsaved: string; pairs: Record<string, string>;
};

const colorKeys = ['primary', 'primaryDeep', 'accent', 'ink', 'muted', 'bg', 'surface', 'ice', 'mist', 'blush', 'onPrimary'] as const;

export function ThemeEditor({ initial, labels }: { initial: ThemeTokens; labels: Labels }) {
  const router = useRouter();
  const guard = useFormGuard();
  const [pending, startTransition] = useTransition();
  const [theme, setTheme] = useState(initial);
  const [acknowledged, setAcknowledged] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const issues = useMemo(() => checkTheme(theme), [theme]);
  const previewCss = themeToCss(theme).replace(':root', '.theme-preview');

  function update(patch: Partial<ThemeTokens>) {
    setTheme((current) => ({ ...current, ...patch }));
    setAcknowledged(false);
    guard.markDirty();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    startTransition(async () => {
      const result = await saveTheme(theme, acknowledged);
      setFailed(!result.ok);
      setMessage(result.ok ? labels.saved : result.message);
      if (result.ok) { guard.clearDirty(); router.refresh(); }
    });
  }

  return (
    <form ref={guard.formRef} className="admin-form" onSubmit={submit}>
      {guard.dirty ? <p className="admin-dirty" role="status">{labels.unsaved}</p> : null}
      {message ? <p className={failed ? 'field-error' : 'form-success'} role={failed ? 'alert' : 'status'}>{message}</p> : null}
      <section aria-labelledby="preset-title">
        <h2 id="preset-title">{labels.presets}</h2>
        <div className="admin-actions">
          {themePresets.map((preset) => <button key={preset.id} type="button" className="btn sm" onClick={() => { setTheme(preset.theme); setAcknowledged(false); guard.markDirty(); }}><span className="swatch" style={{ background: preset.theme.primary }} aria-hidden="true" />{preset.name}</button>)}
        </div>
      </section>
      <div className="admin-grid">
        {colorKeys.map((key) => (
          <div className="form-field" key={key}>
            <label htmlFor={`color-${key}`}>{labels.colors[key]}</label>
            <div className="color-row">
              <input id={`color-${key}`} type="color" value={theme[key]} onChange={(event) => update({ [key]: event.target.value.toUpperCase() })} />
              <input aria-label={`${labels.colors[key]} hex`} value={theme[key]} maxLength={7} onChange={(event) => update({ [key]: event.target.value })} />
            </div>
          </div>
        ))}
        <div className="form-field"><label htmlFor="theme-radius">{labels.radius}</label><input id="theme-radius" type="number" min={0} max={40} value={theme.radius} onChange={(event) => update({ radius: Number(event.target.value) })} /></div>
      </div>
      <section aria-labelledby="preview-title">
        <h2 id="preview-title">{labels.preview}</h2>
        <style dangerouslySetInnerHTML={{ __html: previewCss }} />
        <div className="theme-preview" style={{ background: theme.bg, color: theme.ink, borderRadius: theme.radius, padding: 24, border: '1px solid var(--line)' }}>
          <div style={{ background: theme.surface, borderRadius: theme.radius, padding: 20, border: `1px solid ${theme.ice}` }}>
            <h3 style={{ margin: '0 0 6px', color: theme.ink }}>{labels.previewHeading}</h3>
            <p style={{ margin: '0 0 14px', color: theme.muted }}>{labels.previewBody}</p>
            <span style={{ display: 'inline-block', background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDeep})`, color: theme.onPrimary, padding: '10px 20px', borderRadius: 999, fontWeight: 700 }}>{labels.previewButton}</span>
            <span style={{ marginLeft: 14, color: theme.primaryDeep, fontWeight: 700 }}>{labels.previewButton} →</span>
          </div>
        </div>
      </section>
      {issues.length > 0 ? (
        <div className="admin-note" role="alert">
          <strong>{labels.contrastTitle}</strong>
          <ul>{issues.map((issue) => <li key={issue.pair}>{labels.pairs[issue.pair]}: {issue.ratio.toFixed(2)}:1 (min 4.5:1)</li>)}</ul>
          <label className="admin-check"><input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />{labels.acknowledge}</label>
        </div>
      ) : null}
      <div className="admin-actions"><button className="btn primary" type="submit" disabled={pending || (issues.length > 0 && !acknowledged)}>{pending ? labels.saving : labels.save}</button></div>
    </form>
  );
}
