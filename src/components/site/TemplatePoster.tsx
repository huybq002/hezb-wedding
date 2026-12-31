'use client';

import { useEffect, useRef, useState } from 'react';
import { buildSrcdoc, FRAMES, scaleToFit, type FrameMode } from '@/lib/template-frame';
import { siteUrl } from '@/lib/site-env';

/** Non-interactive, lazy preview of the real invitation: no script or navigation. */
export function TemplatePoster({ html, mode, storageHost }: { html: string; mode: FrameMode; storageHost: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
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
  return <div ref={box} className="template-poster" aria-hidden="true">
    {scale > 0 ? <iframe title="Invitation cover" sandbox="" scrolling="no" loading="lazy" tabIndex={-1} srcDoc={buildSrcdoc(html, storageHost, siteUrl())}
      style={{ width: frame.width, height: frame.height, transform: `scale(${scale})` }} /> : null}
  </div>;
}
