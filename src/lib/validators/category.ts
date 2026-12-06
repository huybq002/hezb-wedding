import { z } from 'zod';

export const categoryInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers and hyphens'),
  name: z.object({ vi: z.string().trim().min(1).max(100), en: z.string().max(100) }).strict(),
  sortOrder: z.number().int().min(0).max(10000),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
