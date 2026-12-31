'use client';

import { ArrowLeft, ArrowRight, Images, Maximize2, X } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { albumImage, type AiAlbum } from '@/lib/ai-albums';

type Props = {
  slug: AiAlbum['slug'];
  label: string;
  photoCount: number;
  featured: readonly number[];
  previous: string;
  next: string;
  position: string;
  browse: string;
  close: string;
  eager?: boolean;
};

export function AiAlbumPhotos({ slug, label, photoCount, featured, previous, next, position, browse, close, eager }: Props) {
  const [active, setActive] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dialogId = useId();
  const imageLabel = (shot: number) => `${label} · ${position.replace('{current}', String(shot)).replace('{total}', String(photoCount))}`;

  function open(shot: number) {
    setActive(shot);
    dialog.current?.showModal();
  }

  function move(direction: -1 | 1) {
    setActive((shot) => (shot - 1 + direction + photoCount) % photoCount + 1);
  }

  function keys(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  }

  const thumbnailCount = Math.min(5, photoCount);
  const thumbnailStart = Math.max(1, Math.min(active - 2, photoCount - thumbnailCount + 1));
  return (
    <div className="ai-album-gallery">
      <div className="ai-album-photos" style={{ gridTemplateColumns: `repeat(${Math.min(3, featured.length)}, minmax(0, 1fr))` }}>
        {featured.map((shot, index) => (
          <button className="ai-photo" type="button" key={shot} onClick={() => open(shot)} aria-haspopup="dialog" aria-controls={dialogId} aria-label={imageLabel(shot)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={albumImage(slug, shot)} alt="" loading={eager && index === 0 ? 'eager' : 'lazy'} decoding="async" />
            <span className="ai-photo-expand"><Maximize2 size={16} aria-hidden="true" /></span>
          </button>
        ))}
      </div>
      <button className="btn ai-browse-photos" type="button" onClick={() => open(1)} aria-haspopup="dialog" aria-controls={dialogId}><Images size={18} aria-hidden="true" />{browse}</button>

      <dialog className="ai-lightbox" ref={dialog} id={dialogId} aria-label={label} onKeyDown={keys} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="ai-lightbox-inner">
          <div className="ai-lightbox-heading">
            <strong>{label}</strong>
            <button className="slider-button" type="button" onClick={() => dialog.current?.close()} aria-label={close} autoFocus><X aria-hidden="true" /></button>
          </div>
          <div className="ai-lightbox-photo"
            onTouchStart={(event) => { const touch = event.touches[0]; start.current = { x: touch.clientX, y: touch.clientY }; }}
            onTouchCancel={() => { start.current = null; }}
            onTouchEnd={(event) => {
              const point = start.current;
              start.current = null;
              if (!point) return;
              const touch = event.changedTouches[0];
              const dx = touch.clientX - point.x;
              const dy = touch.clientY - point.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? -1 : 1);
            }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={albumImage(slug, active)} alt={imageLabel(active)} loading="lazy" decoding="async" />
          </div>
          <div className="ai-lightbox-controls">
            <button className="slider-button" type="button" onClick={() => move(-1)} aria-label={previous}><ArrowLeft aria-hidden="true" /></button>
            <span role="status">{position.replace('{current}', String(active)).replace('{total}', String(photoCount))}</span>
            <button className="slider-button" type="button" onClick={() => move(1)} aria-label={next}><ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="ai-lightbox-thumbs">
            {Array.from({ length: thumbnailCount }, (_, index) => thumbnailStart + index).map((shot) => (
              <button className="ai-lightbox-thumb" key={shot} type="button" aria-label={imageLabel(shot)} aria-pressed={shot === active} onClick={() => setActive(shot)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={albumImage(slug, shot)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
