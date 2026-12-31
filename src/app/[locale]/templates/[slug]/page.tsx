import { ArrowLeft, Maximize2 } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CounterButtons } from '@/components/site/CounterButtons';
import { FrameToggle } from '@/components/site/FrameToggle';
import { QrPreview } from '@/components/site/QrPreview';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';
import { buildMetadata } from '@/lib/seo';
import { getTemplate } from '@/lib/queries/templates';
import { siteUrl, storageHost } from '@/lib/site-env';
import { isLocale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const template = await getTemplate(slug, locale);
  if (!template) return {};
  const messages = getMessages(locale);
  const description = [template.name, template.category?.name, messages.metadata.description].filter(Boolean).join(' · ');
  return buildMetadata({ title: template.name, description, path: `/${locale}/templates/${template.slug}`, image: template.thumbnailUrl.startsWith('https://') ? template.thumbnailUrl : undefined });
}

export default async function TemplatePage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const template = await getTemplate(slug, locale);
  if (!template) notFound();
  const messages = getMessages(locale);
  const colorNames = messages.colors as Record<string, string>;
  return (
    <section className="section template-detail">
      <div className="wrap td">
        <div className="td-heading">
          <a className="detail-back" href={withLocale(locale, '/templates')}><ArrowLeft size={17} aria-hidden="true" />{messages.site.backToGallery}</a>
          <h1 className="serif">{template.name}</h1>
          <p className="sub">{[template.category?.name, template.colorLabel ? (colorNames[template.colorLabel] ?? template.colorLabel) : ''].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="td-info">
          <div className="ctas">
            <a className="btn" href={`/preview/${template.slug}${locale === 'en' ? '?lang=en' : ''}`}><Maximize2 size={16} aria-hidden="true" />{locale === 'vi' ? 'Xem toàn màn hình' : 'Full-screen preview'}</a>
            <a className="btn primary" href={`${withLocale(locale, '/')}?template=${template.slug}#contact`}>{messages.site.consultThis}</a>
          </div>
          <CounterButtons slug={template.slug} views={template.views} likes={template.likes} locale={locale} labels={{ views: messages.site.views, likes: messages.site.likes, like: messages.site.likeTemplate }} />
          <div className="qrbox">
            <QrPreview url={`${siteUrl()}/preview/${template.slug}`} label={messages.site.scanToOpen} />
            <p>{messages.site.scanToOpen}</p>
          </div>
        </div>
        <FrameToggle
          htmlPortrait={template.htmlPortrait}
          htmlLandscape={template.htmlLandscape}
          storageHost={storageHost()}
          title={template.name}
          labels={{ portrait: messages.site.portrait, landscape: messages.site.landscape, noPreview: messages.site.noPreview, group: messages.site.frameSwitch }}
        />
      </div>
    </section>
  );
}
