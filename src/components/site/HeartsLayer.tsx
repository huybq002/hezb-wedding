'use client';

import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const subscribe = (callback: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};

const hearts = [
  { left: '6%', size: 22, delay: 0 }, { left: '22%', size: 15, delay: 2 }, { left: '46%', size: 26, delay: 4 },
  { left: '63%', size: 16, delay: 1 }, { left: '78%', size: 20, delay: 5 }, { left: '92%', size: 14, delay: 3 },
];

/** Decorative rising hearts. Hidden from assistive tech and not rendered when the visitor prefers reduced motion. */
export function HeartsLayer() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);
  if (reduced) return null;
  return (
    <div className="hearts" aria-hidden="true">
      {hearts.map((heart) => (
        <span key={heart.left} className="heart" style={{ left: heart.left, bottom: 30, fontSize: heart.size, animationDelay: `${heart.delay}s` }}>♥</span>
      ))}
    </div>
  );
}
