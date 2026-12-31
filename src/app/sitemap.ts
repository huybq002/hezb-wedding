import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/routing';
import { listTemplates } from '@/lib/queries/templates';
import { siteUrl } from '@/lib/site-env';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const templates = await listTemplates({}, 'vi');
  const paths = ['', '/templates', '/photo-albums', '/contact', ...templates.map((template) => `/templates/${template.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      changeFrequency: path === '' ? ('weekly' as const) : ('monthly' as const),
      priority: path === '' ? 1 : path === '/templates' ? 0.8 : 0.6,
      alternates: { languages: Object.fromEntries(locales.map((other) => [other, `${base}/${other}${path}`])) },
    })),
  );
}
