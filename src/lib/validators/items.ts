import { z } from 'zod';
import type { ItemIcon, ItemKind, StoredPayload } from '../../types/wedding.ts';

export const itemIcons = [
  'heart', 'mail', 'music', 'calendar', 'map-pin', 'gift', 'camera', 'users',
  'sparkles', 'clock', 'palette', 'share', 'check-circle', 'message-circle',
] as const satisfies readonly ItemIcon[];

/** Both languages present; Vietnamese is required, English may be blank and falls back to it. */
const required = z.object({ vi: z.string().trim().min(1).max(2000), en: z.string().max(2000) }).strict();
const optional = z.object({ vi: z.string().max(2000), en: z.string().max(2000) }).strict();
const icon = z.enum(itemIcons);
const link = z.string().trim().max(500).refine((value) => value === '' || value.startsWith('/') || value.startsWith('#') || /^https?:\/\//.test(value), 'Invalid link');

const schemas = {
  hero_point: z.object({ text: required }).strict(),
  product: z.object({ title: required, body: required, icon, link, badge: optional, imageUrl: link.optional() }).strict(),
  step: z.object({ title: required, body: required, icon, tagLabel: optional }).strict(),
  why: z.object({ title: required, body: required, icon }).strict(),
  rsvp_row: z.object({ guest: required, status: z.enum(['ok', 'wait', 'no']), note: optional }).strict(),
  testimonial: z.object({ name: required, quote: required, avatarUrl: z.string().max(500) }).strict(),
  faq: z.object({ question: required, answer: required }).strict(),
  plan: z.object({ name: required, price: optional, amountVnd: z.number().int().min(0).max(999999999999).nullable().optional(), priceFrom: z.boolean().optional(), duration: optional, features: z.array(required).max(20), highlighted: z.boolean(), badge: optional }).strict(),
} satisfies Record<ItemKind, z.ZodType>;

/** Validates the stored jsonb payload of an item. Throws a ZodError when invalid. */
export function parseItemPayload<K extends ItemKind>(kind: K, raw: unknown): StoredPayload<K> {
  return schemas[kind].parse(raw) as unknown as StoredPayload<K>;
}

export const itemInputSchema = z.object({
  sectionId: z.string().uuid(),
  kind: z.enum(['hero_point', 'product', 'step', 'why', 'rsvp_row', 'testimonial', 'faq', 'plan']),
  sortOrder: z.number().int().min(0).max(10000),
  isPublished: z.boolean(),
  payload: z.unknown(),
});
