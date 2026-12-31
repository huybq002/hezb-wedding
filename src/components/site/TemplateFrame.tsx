'use client';

import { useEffect, useRef, useState } from 'react';
import { siteUrl } from '@/lib/site-env';
import { FRAMES, buildSrcdoc, scaleToFit, type FrameMode } from '@/lib/template-frame';

type TemplateFrameProps = { html: string | null; mode: FrameMode; storageHost: string; title?: string; noPreviewLabel?: string };

/** Renders template HTML in a sandboxed iframe (scripts only, no same-origin) scaled to its container. */
export function TemplateFrame({ html, mode, storageHost, title = '', noPreviewLabel = '' }: TemplateFrameProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const frame = FRAMES[mode];

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const update = () => setScale(scaleToFit(frame.width, element.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [frame.width]);

  if (html === null || html.trim() === '') return <div className="tf-empty" role="status">{noPreviewLabel}</div>;
  return (
    <div ref={box} className="tf-box" style={{ height: frame.height * scale }}>
      <iframe
        title={title}
        sandbox="allow-scripts"
        srcDoc={buildSrcdoc(html, storageHost, siteUrl())}
        loading="lazy"
        style={{ width: frame.width, height: frame.height, transform: `scale(${scale})` }}
      />
    </div>
  );
}
