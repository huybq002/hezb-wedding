'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { saveTheme } from '@/lib/actions/settings';
import { checkTheme } from '@/lib/contrast';
import { resolveSeason, seasonSettings, seasonModes, seasonSwatches, seasons, seasonImageSettings, resolveSeasonImage, isSeasonImageUrl } from '@/lib/seasons';
import type { Season, SeasonIntensity, SeasonMode } from '@/lib/seasons';
import { SeasonLayer } from '@/components/site/SeasonLayer';
import { themePresets, themeToCss } from '@/lib/theme';
import type { ThemeTokens } from '@/types/wedding';
import { ImageUploader } from './ImageUploader';
import { useFormGuard } from './use-form-guard';

type Labels = {
  presets: string; colors: Record<string, string>; radius: string; preview: string; previewHeading: string; previewButton: string; previewBody: string;
  seasonTitle: string; seasonHint: string; seasonMode: string; seasonIntensity: string; seasonPalette: string; seasonActive: string; seasonOptions: Record<SeasonMode, string>; seasonDescriptions: Record<SeasonMode, string>; intensityOptions: Record<SeasonIntensity, string>;
  seasonalImages: string; seasonalImagesHint: string; seasonalUpload: string; seasonalUrl: string; seasonalDefault: string; seasonalCustom: string; seasonalReset: string; seasonalPreviewLink: string; seasonalImageInvalid: string;
  contrastTitle: string; acknowledge: string; save: string; saving: string; saved: string; unsaved: string; pairs: Record<string, string>;
};

const colorKeys = ['primary', 'primaryDeep', 'accent', 'ink', 'muted', 'bg', 'surface', 'ice', 'mist', 'blush', 'onPrimary'] as const;

export function ThemeEditor({ initial, labels, heroImageUrl }: { initial: ThemeTokens; labels: Labels; heroImageUrl: string }) {
  const router = useRouter();
  const guard = useFormGuard();
  const [pending, startTransition] = useTransition();
  const [theme, setTheme] = useState<ThemeTokens>({ ...initial, ...seasonSettings(initial), seasonImages: seasonImageSettings(initial) });
  const [editSeason, setEditSeason] = useState<Season>(resolveSeason(initial.seasonMode) === 'off' ? 'spring' : resolveSeason(initial.seasonMode) as Season);
  const [uploading, setUploading] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const issues = useMemo(() => checkTheme(theme), [theme]);
  const appearance = seasonSettings(theme);
  const activeSeason = resolveSeason(appearance.seasonMode);
  const customImages = theme.seasonImages ?? {};
  const invalidImage = seasons.some((season) => !!customImages[season] && !isSeasonImageUrl(customImages[season]));
  const previewCss = themeToCss(theme).replace(':root', '.theme-preview');

  function update(patch: Partial<ThemeTokens>) {
    setTheme((current) => ({ ...current, ...patch }));
    setAcknowledged(false);
    guard.markDirty();
  }

  function updateImage(season: Season, url: string) {
    setTheme((current) => ({ ...current, seasonImages: { ...current.seasonImages, [season]: url } }));
    guard.markDirty();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading || pending || invalidImage) return;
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
          {themePresets.map((preset) => <button key={preset.id} type="button" className="btn sm" onClick={() => { setTheme({ ...preset.theme, ...appearance, seasonImages: { ...customImages } }); setAcknowledged(false); guard.markDirty(); }}><span className="swatch" style={{ background: preset.theme.primary }} aria-hidden="true" />{preset.name}</button>)}
        </div>
      </section>
      <section className="season-settings" aria-labelledby="season-title">
        <h2 id="season-title">{labels.seasonTitle}</h2>
        <p className="muted">{labels.seasonHint}</p>
        <fieldset className="season-choices">
          <legend className="sr-only">{labels.seasonMode}</legend>
          {seasonModes.map((mode) => {
            const swatch = mode === 'auto' || mode === 'off' ? null : seasonSwatches[mode as Season];
            return (
              <label key={mode} className="season-option">
                <input type="radio" name="season-mode" value={mode} checked={appearance.seasonMode === mode} onChange={() => update({ seasonMode: mode })} />
                <span className="season-swatch" style={swatch ? { background: `linear-gradient(140deg, ${swatch.light}, ${swatch.dark})` } : undefined} data-mode={mode} aria-hidden="true" />
                <span><strong>{labels.seasonOptions[mode]}</strong><small>{labels.seasonDescriptions[mode]}</small></span>
              </label>
            );
          })}
        </fieldset>
        <div className="admin-grid season-controls">
          <div className="form-field"><label htmlFor="season-intensity">{labels.seasonIntensity}</label>
            <select id="season-intensity" value={appearance.seasonIntensity} onChange={(event) => update({ seasonIntensity: event.target.value as SeasonIntensity })} disabled={appearance.seasonMode === 'off'}>
              {Object.entries(labels.intensityOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <label className="admin-check"><input type="checkbox" checked={appearance.seasonPalette} disabled={appearance.seasonMode === 'off'} onChange={(event) => update({ seasonPalette: event.target.checked })} />{labels.seasonPalette}</label>
        </div>
        <div className="season-preview seasonal-hero" data-season={activeSeason} data-season-palette={appearance.seasonPalette}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolveSeasonImage(activeSeason, theme, heroImageUrl)} alt="" loading="lazy" />
          <div className="season-preview-overlay" aria-hidden="true" />
          <SeasonLayer season={activeSeason} intensity={appearance.seasonIntensity} />
          <div className="season-preview-copy">
            <span>{labels.seasonActive}: {labels.seasonOptions[activeSeason]}</span>
            <h3 className="serif">{labels.previewHeading}</h3>
            <span className="season-preview-button">{labels.previewButton}</span>
          </div>
        </div>
      </section>
      <section className="season-settings" aria-labelledby="season-image-title">
        <h2 id="season-image-title">{labels.seasonalImages}</h2>
        <p className="muted">{labels.seasonalImagesHint}</p>
        <fieldset className="season-image-grid" disabled={uploading || pending}>
          <legend className="sr-only">{labels.seasonalImages}</legend>
          {seasons.map((season) => (
            <button key={season} type="button" className="season-image-card" aria-pressed={editSeason === season} onClick={() => setEditSeason(season)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={resolveSeasonImage(season, theme, heroImageUrl)} alt="" loading="lazy" />
              <span><strong>{labels.seasonOptions[season]}</strong><small>{isSeasonImageUrl(customImages[season]) ? labels.seasonalCustom : labels.seasonalDefault}</small></span>
            </button>
          ))}
        </fieldset>
        <fieldset className="season-image-editor" disabled={pending}>
          <legend>{labels.seasonOptions[editSeason]}</legend>
          <ImageUploader key={editSeason} bucket="wedding-media" label={labels.seasonalUpload} value={isSeasonImageUrl(customImages[editSeason]) ? customImages[editSeason] : ''} persistedValue={initial.seasonImages?.[editSeason] ?? ''} onUploaded={(url) => updateImage(editSeason, url)} onBusyChange={setUploading} cleanupUnsaved={false} pasteAnywhere={false} />
          <div className="form-field">
            <label htmlFor="season-image-url">{labels.seasonalUrl}</label>
            <input id="season-image-url" value={customImages[editSeason] ?? ''} onChange={(event) => updateImage(editSeason, event.target.value)} disabled={uploading} placeholder="https://..." />
          </div>
          {invalidImage ? <p className="field-error" role="alert">{labels.seasonalImageInvalid}</p> : null}
          <div className="admin-actions">
            <button type="button" className="btn sm" disabled={uploading || !customImages[editSeason]} onClick={() => updateImage(editSeason, '')}>{labels.seasonalReset}</button>
            <a className="btn sm" href={`/vi?previewSeason=${editSeason}`} target="_blank" rel="noreferrer">{labels.seasonalPreviewLink} ↗</a>
          </div>
        </fieldset>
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
      <div className="admin-actions"><button className="btn primary" type="submit" disabled={pending || uploading || invalidImage || (issues.length > 0 && !acknowledged)}>{pending ? labels.saving : labels.save}</button></div>
    </form>
  );
}
