import { z } from 'zod';

export const maxTemplateHtmlBytes = 512_000;

const localized = z.object({ vi: z.string().trim().min(1).max(200), en: z.string().max(200) }).strict();
const html = z.string().max(maxTemplateHtmlBytes).nullable();

export const templateInputSchema = z
  .object({
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers and hyphens'),
    name: localized,
    categoryId: z.string().uuid().nullable(),
    colorLabel: z.string().trim().max(40),
    tags: z.array(z.string().trim().min(1).max(40)).max(12),
    htmlPortrait: html,
    htmlLandscape: html,
    thumbnailUrl: z.string().max(500),
    isFeatured: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.number().int().min(0).max(10000),
  })
  .refine((value) => value.htmlPortrait !== null || value.htmlLandscape !== null, {
    message: 'At least one of htmlPortrait or htmlLandscape is required',
    path: ['htmlPortrait'],
  });

export type TemplateInput = z.infer<typeof templateInputSchema>;
