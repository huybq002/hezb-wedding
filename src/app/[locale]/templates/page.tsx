import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TemplateGrid } from '@/components/site/TemplateGrid';
import { getMessages } from '@/lib/i18n';
import { withLocale } from '@/lib/items';
import { buildMetadata } from '@/lib/seo';
import { listCategories, listTemplates } from '@/lib/queries/templates';
import { isLocale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string; color?: string }> };

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return buildMetadata({ title: messages.site.galleryTitle, description: messages.metadata.description, path: `/${locale}/templates` });
}

export default async function TemplatesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { category, color } = await searchParams;
  const messages = getMessages(locale);
  const [templates, categories, all] = await Promise.all([
    listTemplates({ categorySlug: category, colorLabel: color }, locale),
    listCategories(locale),
    listTemplates({}, locale),
  ]);
  const colors = [...new Set(all.map((template) => template.colorLabel).filter(Boolean))];
  const base = withLocale(locale, '/templates');
  const colorNames = messages.colors as Record<string, string>;
  return (
    <section className="section template-gallery">
      <div className="wrap">
        <header className="gallery-banner">
          <div className="gallery-banner-copy">
            <h1 className="serif">{messages.site.galleryTitle}</h1>
            <p className="sub">{messages.site.gallerySub}</p>
          </div>
        </header>
        <div className="gallery-filters">
          <nav aria-label={messages.site.filterCategory}>
            <ul className="chips">
              <li><a href={color ? `${base}?color=${encodeURIComponent(color)}` : base} aria-current={!category ? 'page' : undefined}>{messages.site.allCategories}</a></li>
              {categories.map((item) => <li key={item.slug}><a href={`${base}?category=${encodeURIComponent(item.slug)}${color ? `&color=${encodeURIComponent(color)}` : ''}`} aria-current={category === item.slug ? 'page' : undefined}>{item.name}</a></li>)}
            </ul>
          </nav>
          <nav aria-label={messages.site.filterColor}>
            <ul className="chips">
              <li><a href={category ? `${base}?category=${encodeURIComponent(category)}` : base} aria-current={!color ? 'page' : undefined}>{messages.site.allColors}</a></li>
              {colors.map((item) => <li key={item}><a href={`${base}?color=${encodeURIComponent(item)}${category ? `&category=${encodeURIComponent(category)}` : ''}`} aria-current={color === item ? 'page' : undefined}>{colorNames[item] ?? item}</a></li>)}
            </ul>
          </nav>
        </div>
        {templates.length > 0 ? <TemplateGrid templates={templates} locale={locale} /> : <p role="status">{messages.site.noTemplates}</p>}
      </div>
    </section>
  );
}
