import type { Metadata } from 'next';
import { siteUrl } from './site-env.ts';

const DEFAULT_IMAGE = '/brand/hezb-wedding-social-card.jpg';

/** Canonical, language alternates and Open Graph for one public page. `path` includes the locale prefix. */
export function buildMetadata(args: { title: string; description: string; path: string; image?: string }): Metadata {
  const base = siteUrl();
  const url = `${base}${args.path}`;
  const image = args.image ?? DEFAULT_IMAGE;
  const imageUrl = /^https?:/.test(image) ? image : `${base}${image}`;
  const localized = /^[/](vi|en)(?<rest>[/].*)?$/.exec(args.path);
  const rest = localized?.groups?.rest ?? '';
  const languages = localized ? { vi: `${base}/vi${rest}`, en: `${base}/en${rest}`, 'x-default': `${base}/vi${rest}` } : undefined;
  return {
    title: args.title,
    description: args.description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: { title: args.title, description: args.description, url, siteName: 'Hezb Wedding', type: 'website', images: [{ url: imageUrl, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: args.title, description: args.description, images: [imageUrl] },
  };
}
