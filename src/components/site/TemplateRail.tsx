'use client';

import { ArrowUpRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Locale } from '@/i18n/routing';
import { TemplatePoster } from './TemplatePoster';

type RailItem = { htmlPortrait?: string | null; slug: string; name: string; thumbnailUrl: string; views: number; href: string };
type RailProps = {
  locale: Locale;
  items: RailItem[];
  moreHref: string;
  storageHost: string;
  labels: {
    more: string;
    views: string;
    previous: string;
    next: string;
    gallery: string;
    range: string;
  };
};

export function TemplateRail({ locale, items, moreHref, labels, storageHost }: RailProps) {
  const [range, setRange] = useState({ first: 1, last: items.length, atStart: true, atEnd: true });
  const rail = useRef<HTMLUListElement>(null);
  const railId = useId();
  const number = new Intl.NumberFormat(locale, { notation: 'compact' });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    function measure() {
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      const shown = Array.from(element.children).flatMap((card, index) => {
        const { left, right } = card.getBoundingClientRect();
        return left >= bounds.left - 2 && right <= bounds.right + 2 ? [index + 1] : [];
      });
      const atStart = element.scrollLeft < 2;
      const atEnd = element.scrollWidth - element.clientWidth - element.scrollLeft < 2;
      if (!shown.length) return;
      const first = shown[0];
      const last = shown[shown.length - 1];
      setRange((current) => current.first === first && current.last === last && current.atStart === atStart && current.atEnd === atEnd
        ? current : { first, last, atStart, atEnd });
    }
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    element.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      element.removeEventListener('scroll', measure);
    };
  }, [items.length]);

  function move(direction: -1 | 1) {
    const element = rail.current;
    if (!element || (direction < 0 ? range.atStart : range.atEnd)) return;
    const leading = Math.max(0, (direction > 0 ? range.last : range.first - (range.last - range.first + 1) - 1));
    const destination = element.children[leading];
    if (!destination) return;
    element.scrollTo({ left: destination.getBoundingClientRect().left - element.getBoundingClientRect().left + element.scrollLeft });
  }

  function handleKeys(event: KeyboardEvent) {
    if (event.target !== rail.current || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  const visible = range.first === range.last ? String(range.first) : `${range.first}–${range.last}`;
  const position = labels.range.replace('{visible}', visible).replace('{total}', String(items.length));
  return (
    <>
      <div className="rail-toolbar">
        <a className="btn rail-more" href={moreHref}>{labels.more} <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
      <ul className="rail" id={railId} ref={rail} tabIndex={range.atStart && range.atEnd ? -1 : 0} onKeyDown={handleKeys} aria-label={labels.gallery}>
        {items.map((item) => {
          const html = item.htmlPortrait;
          return (
            <li className="tpl" key={item.slug}>
              <a href={item.href}>
                <div className="shot">
                  {html ? <TemplatePoster html={html} mode="portrait" storageHost={storageHost} thumbnailUrl={item.thumbnailUrl} />
                    : item.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.thumbnailUrl} alt="" loading="lazy" />
                    ) : <span className="n">{item.name}</span>}
                </div>
                <div className="meta"><b>{item.name}</b><span>{number.format(item.views)} {labels.views}</span></div>
              </a>
            </li>
          );
        })}
      </ul>
      {!range.atStart || !range.atEnd ? (
        <div className="rail-controls">
          <button className="slider-button" type="button" aria-disabled={range.atStart} aria-label={labels.previous} aria-controls={railId} onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
          <span role="status">{position}</span>
          <button className="slider-button" type="button" aria-disabled={range.atEnd} aria-label={labels.next} aria-controls={railId} onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
        </div>
      ) : null}
    </>
  );
}
