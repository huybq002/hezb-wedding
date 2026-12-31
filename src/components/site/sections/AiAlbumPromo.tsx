import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import { aiAlbums, albumImage } from '@/lib/ai-albums';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';

export function AiAlbumPromo({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).aiAlbums;
  const albums = [aiAlbums[0], aiAlbums[3], aiAlbums[4]];
  return (
    <section className="section ai-promo" aria-labelledby="ai-promo-title">
      <div className="wrap ai-promo-grid">
        <div className="ai-promo-copy">
          <p className="ai-promo-label">{copy.nav}</p>
          <h2 className="serif" id="ai-promo-title">{copy.promoTitle}</h2>
          <p>{copy.promoIntro}</p>
          <a className="btn ai-album-cta" href={withLocale(locale, '/photo-albums')}>{copy.browse}<ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <div className="ai-promo-photos" aria-hidden="true">
          {albums.map((album) => (
            <div className="ai-photo" key={album.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={albumImage(album.slug)} alt="" loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
