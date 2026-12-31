'use client';

import { TemplatePoster } from './TemplatePoster';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';

type RailItem = { htmlPortrait?: string | null; htmlLandscape?: string | null; slug: string; name: string; thumbnailUrl: string; views: number; href: string };
type RailProps = {
  locale: Locale;
  items: RailItem[];
  moreHref: string;
  storageHost: string;
  labels: { portrait: string; landscape: string; switchLabel: string; more: string; views: string };
};

export function TemplateRail({ locale, items, moreHref, labels, storageHost }: RailProps) {
  const [mode, setMode] = useState<'portrait' | 'landscape'>('portrait');
  const number = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', { notation: 'compact' });
  return (
    <>
      <div className="switch" role="group" aria-label={labels.switchLabel} style={{ marginTop: 18 }}>
        <button type="button" className="btn sm" aria-pressed={mode === 'portrait'} onClick={() => setMode('portrait')}>{labels.portrait}</button>
        <button type="button" className="btn sm" aria-pressed={mode === 'landscape'} onClick={() => setMode('landscape')}>{labels.landscape}</button>
        <a className="btn primary sm" href={moreHref}>{labels.more} →</a>
      </div>
      <ul className="rail" data-mode={mode}>
        {items.map((item) => (
          <li className="tpl" key={item.slug}>
            <a href={item.href}>
              <div className="shot">
                {(mode === 'portrait' ? item.htmlPortrait : item.htmlLandscape) ? (
                  <TemplatePoster html={(mode === 'portrait' ? item.htmlPortrait : item.htmlLandscape)!} mode={mode} storageHost={storageHost} />
                ) : item.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.thumbnailUrl} alt="" loading="lazy" />
                ) : (
                  <span className="n">{item.name}</span>
                )}
              </div>
              <div className="meta"><b>{item.name}</b><span>{number.format(item.views)} {labels.views}</span></div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
