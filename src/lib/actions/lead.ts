'use server';

import { checkRateLimit } from '@/lib/rate-limit';
import { getPublicClient } from '@/lib/supabase/public';
import { leadSchema, normalizeContact } from '@/lib/validators/lead';

export type LeadResult = { ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string> };

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.WEDDING_TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret, response: token }) });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return typeof result === 'object' && result !== null && 'success' in result && result.success === true;
  } catch {
    return false;
  }
}

/** Consultation request. A filled honeypot looks successful to the bot and writes nothing. */
export async function submitLead(input: unknown): Promise<LeadResult> {
  const honeypot = typeof input === 'object' && input !== null && 'website' in input ? (input as { website?: unknown }).website : '';
  if (typeof honeypot === 'string' && honeypot.length > 0) return { ok: true };
  if (!(await checkRateLimit('lead'))) return { ok: false, message: 'rate_limited' };

  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && !(field in fieldErrors)) fieldErrors[field] = issue.message;
    }
    return { ok: false, message: 'invalid', fieldErrors };
  }
  const data = parsed.data;
  if (!(await verifyTurnstile(data.turnstileToken ?? ''))) return { ok: false, message: 'turnstile' };

  const client = getPublicClient();
  if (!client) return { ok: true };

  let templateId: string | null = null;
  if (data.templateSlug) {
    const { data: template } = await client.from('wedding_templates').select('id').eq('slug', data.templateSlug).maybeSingle();
    templateId = (template as { id: string } | null)?.id ?? null;
  }
  const { error } = await client.from('wedding_leads').insert({
    name: data.name,
    contact: normalizeContact(data.contact),
    wedding_date: data.weddingDate || null,
    message: data.message || null,
    template_id: templateId,
    utm_source: data.utmSource || null,
    utm_medium: data.utmMedium || null,
    utm_campaign: data.utmCampaign || null,
    locale: data.locale,
  });
  return error ? { ok: false, message: 'save_failed' } : { ok: true };
}
