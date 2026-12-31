import type { CSSProperties } from 'react';
import type { Season, SeasonIntensity } from '@/lib/seasons';

/** Lightweight deterministic CSS particles: no canvas, timers, or pointer interception. */
export function SeasonLayer({ season, intensity }: { season: Season | 'off'; intensity: SeasonIntensity }) {
  if (season === 'off' || intensity === 'none') return null;
  const count = intensity === 'standard' ? 30 : 14;
  return (
    <div className="season-layer" data-effect={season} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="season-particle" style={{
          '--x': `${(i * 37 + 9) % 100}%`,
          '--start': `${(i * 29 + 13) % 100}%`,
          '--size': `${5 + (i * 7) % 12}px`,
          '--delay': `-${(i * 17) % 22}s`,
          '--duration': `${12 + (i * 11) % 12}s`,
          '--drift': `${(i % 2 ? -1 : 1) * (20 + (i * 13) % 80)}px`,
          '--spin': `${i % 2 ? -360 : 360}deg`,
        } as CSSProperties} />
      ))}
    </div>
  );
}
