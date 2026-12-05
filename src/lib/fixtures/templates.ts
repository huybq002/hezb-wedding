import type { LocalizedText } from '../i18n-content.ts';

export type RawTemplate = {
  id: string;
  slug: string;
  name: LocalizedText;
  categorySlug: string | null;
  colorLabel: string;
  tags: string[];
  htmlPortrait: string | null;
  htmlLandscape: string | null;
  thumbnailUrl: string;
  likes: number;
  views: number;
  isFeatured: boolean;
};

export const fixtureCategories: { slug: string; name: LocalizedText; sortOrder: number }[] = [
  { slug: 'wedding', name: { vi: 'Thiệp cưới', en: 'Wedding' }, sortOrder: 10 },
  { slug: 'engagement', name: { vi: 'Lễ ăn hỏi', en: 'Engagement' }, sortOrder: 20 },
];

const page = (title: string, bg: string, fg: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%}body{display:grid;place-items:center;background:${bg};color:${fg};font:600 28px/1.3 'Times New Roman',serif;text-align:center}</style></head><body><div>${title}<br><small style="font:400 14px 'Segoe UI',sans-serif">Demo template</small></div></body></html>`;

export const fixtureTemplates: RawTemplate[] = [
  { id: 'fixture-1', slug: 'sky-veil', name: { vi: 'Mây trời', en: 'Sky Veil' }, categorySlug: 'wedding', colorLabel: 'blue', tags: ['light', 'minimal'], htmlPortrait: page('Mây trời', '#DCEBFF', '#23264A'), htmlLandscape: page('Mây trời', '#EEF3FF', '#23264A'), thumbnailUrl: '', likes: 128, views: 2400, isFeatured: true },
  { id: 'fixture-2', slug: 'blush-letter', name: { vi: 'Thư hồng', en: 'Blush Letter' }, categorySlug: 'wedding', colorLabel: 'pink', tags: ['romantic'], htmlPortrait: page('Thư hồng', '#FBE3EE', '#5A2742'), htmlLandscape: null, thumbnailUrl: '', likes: 96, views: 1700, isFeatured: true },
  { id: 'fixture-3', slug: 'quiet-garden', name: { vi: 'Vườn yên', en: 'Quiet Garden' }, categorySlug: 'engagement', colorLabel: 'green', tags: ['garden'], htmlPortrait: null, htmlLandscape: page('Vườn yên', '#E4F3E8', '#1F4A33'), thumbnailUrl: '', likes: 64, views: 900, isFeatured: false },
];
