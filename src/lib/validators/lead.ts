import { z } from 'zod';

/** Phone numbers keep digits and a leading plus; zalo links are trimmed and kept as written. */
export function normalizeContact(contact: string): string {
  const trimmed = contact.trim();
  if (/^https?:[/][/]/i.test(trimmed)) return trimmed;
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/[^0-9]/g, '');
}

const phone = /^(0|[+]84)[0-9]{9}$/;
const zalo = /^https:[/][/]zalo[.]me[/][A-Za-z0-9._~:/?#@!$&'()*+,;=%-]{1,180}$/;

function isValidContact(contact: string): boolean {
  const normalized = normalizeContact(contact);
  return phone.test(normalized) || zalo.test(normalized);
}

const optionalText = (max: number) => z.string().trim().max(max).optional();

/** Error messages are stable codes; the form maps them to localized copy. */
export const leadSchema = z.object({
  name: z.string().trim().min(1, 'name_required').max(120, 'name_too_long'),
  contact: z.string().trim().max(200, 'contact_invalid').refine(isValidContact, 'contact_invalid'),
  weddingDate: z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, 'date_invalid').optional().or(z.literal('')),
  templateSlug: optionalText(120),
  message: z.string().trim().max(2000, 'message_too_long').optional(),
  consent: z.literal(true, 'consent_required'),
  website: z.string().max(0).optional().or(z.literal('')),
  locale: z.enum(['vi', 'en']),
  utmSource: optionalText(200),
  utmMedium: optionalText(200),
  utmCampaign: optionalText(200),
  turnstileToken: z.string().max(4000).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export const leadStatuses = ['new', 'contacted', 'won', 'lost'] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export const leadUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(leadStatuses),
  note: z.string().max(4000),
});
