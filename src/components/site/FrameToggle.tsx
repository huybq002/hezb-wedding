'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { TemplateFrame } from './TemplateFrame';
import type { FrameMode } from '@/lib/template-frame';

type FrameToggleProps = {
  htmlPortrait: string | null;
  htmlLandscape: string | null;
  storageHost: string;
  title: string;
  labels: { portrait: string; landscape: string; noPreview: string; group: string };
};

export function FrameToggle({ htmlPortrait, htmlLandscape, storageHost, title, labels }: FrameToggleProps) {
  const modes: FrameMode[] = (['portrait', 'landscape'] as const).filter((mode) => (mode === 'portrait' ? htmlPortrait : htmlLandscape) !== null);
  const available = modes.length > 0 ? modes : (['portrait'] as FrameMode[]);
  const [mode, setMode] = useState<FrameMode>(available[0]);
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});

  function move(event: KeyboardEvent, from: FrameMode) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const index = available.indexOf(from);
    const next = available[(index + (event.key === 'ArrowRight' ? 1 : available.length - 1)) % available.length];
    setMode(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="ft">
      <div role="tablist" aria-label={labels.group} className="switch">
        {available.map((value) => (
          <button
            key={value}
            ref={(element) => { tabs.current[value] = element; }}
            type="button"
            role="tab"
            id={`frame-tab-${value}`}
            aria-selected={mode === value}
            aria-controls="frame-panel"
            tabIndex={mode === value ? 0 : -1}
            className="btn sm"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            onKeyDown={(event) => move(event, value)}
          >
            {value === 'portrait' ? labels.portrait : labels.landscape}
          </button>
        ))}
      </div>
      <div id="frame-panel" role="tabpanel" aria-labelledby={`frame-tab-${mode}`} className={`ft-stage ft-${mode}`}>
        <div className={mode === 'portrait' ? 'ft-phone' : 'ft-laptop'}>
          <TemplateFrame html={mode === 'portrait' ? htmlPortrait : htmlLandscape} mode={mode} storageHost={storageHost} title={title} noPreviewLabel={labels.noPreview} />
        </div>
      </div>
    </div>
  );
}
