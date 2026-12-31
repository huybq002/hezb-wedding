'use client';

import { useEffect, useRef, useState } from 'react';
import { buildSrcdoc, FRAMES, scaleToFit, type FrameMode } from '@/lib/template-frame';
import { siteUrl } from '@/lib/site-env';

/** Non-interactive, lazy preview of the real invitation: no script or navigation. */
export function TemplatePoster({ html, mode, storageHost, thumbnailUrl }: { html: string; mode: FrameMode; storageHost: string; thumbnailUrl?: string }) {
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
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {thumbnailUrl ? <img src={thumbnailUrl} alt="" loading="lazy" /> : null}
    {scale > 0 ? <iframe title="Invitation cover" sandbox="" loading="lazy" tabIndex={-1} srcDoc={buildSrcdoc(html, storageHost, siteUrl(), 'poster')}
      style={{ width: frame.width, height: frame.height, transform: `scale(${scale})` }} /> : null}
  </div>;
}
