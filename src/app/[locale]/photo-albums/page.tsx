import { ArrowRight, ArrowUpRight, Camera } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AiAlbumPhotos } from '@/components/site/AiAlbumPhotos';
import { isLocale } from '@/i18n/routing';
import { aiAlbums, albumImage, totalAiAlbumPhotos } from '@/lib/ai-albums';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';
import { buildMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getMessages(locale).aiAlbums;
  return buildMetadata({ title: copy.title, description: copy.intro, path: withLocale(locale, '/photo-albums'), image: albumImage('saigon') });
}

export default async function AiAlbumPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getMessages(locale).aiAlbums;
  const contact = withLocale(locale, '/contact');

  return (
    <div className="ai-album-page">
      <header className="ai-album-hero">
        <div className="wrap ai-album-hero-grid">
          <div className="ai-album-hero-copy">
            <h1 className="serif">{copy.title}</h1>
            <p>{copy.intro}</p>
            <a className="btn ai-album-cta" href="#bo-anh">{copy.browse} <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
          <div className="ai-album-hero-image" style={{ backgroundImage: `url("${albumImage('saigon', 3)}")` }} aria-hidden="true" />
        </div>
      </header>
      <section className="wrap ai-album-collection" id="bo-anh" aria-label={copy.examples}>
        <p className="ai-sample-label"><Camera size={16} aria-hidden="true" />{copy.samples.replace('{albums}', String(aiAlbums.length)).replace('{photos}', String(totalAiAlbumPhotos))}</p>
        {aiAlbums.map((album, index) => (
          <article className="ai-collection-item" data-tone={album.tone} key={album.slug} id={album.slug}>
            <div className="ai-collection-heading">
              <div>
                <h2 className="serif">{album.name[locale]}</h2>
                <p>{album.description[locale]}</p>
              </div>
              <a className="btn ai-style-link" href={`${contact}?album=${album.slug}`}>{copy.choose} <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            <AiAlbumPhotos slug={album.slug} label={album.name[locale]} featured={album.featured} photoCount={album.photoCount} browse={copy.openPhotos.replace('{count}', String(album.photoCount))} close={copy.closePhotos} previous={copy.previous} next={copy.next} position={copy.position} eager={index === 0} />
          </article>
        ))}
      </section>
      <section className="wrap ai-album-process" aria-labelledby="album-process-title">
        <div>
          <h2 className="serif" id="album-process-title">{copy.process}</h2>
          <p>{copy.processBody}</p>
        </div>
        <a className="btn primary" href={`${contact}?service=photo-album`}>{copy.advice} <ArrowUpRight size={16} aria-hidden="true" /></a>
      </section>
    </div>
  );
}
