'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { albumInquiry } from '@/lib/ai-albums';
import { submitLead } from '@/lib/actions/lead';
import { getMessages } from '@/lib/i18n';
import { leadSchema, type LeadInput } from '@/lib/validators/lead';
import type { Locale } from '@/i18n/routing';
import { TurnstileWidget } from './TurnstileWidget';

type LeadFormProps = { locale: Locale; templates: { slug: string; name: string }[] };

export function LeadForm({ locale, templates }: LeadFormProps) {
  const messages = getMessages(locale).lead;
  const searchParams = useSearchParams();
  const siteKey = process.env.NEXT_PUBLIC_WEDDING_TURNSTILE_SITE_KEY;
  const [pending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  const [token, setToken] = useState('');
  const requested = searchParams.get('template') ?? '';
  const initialTemplate = templates.some((template) => template.slug === requested) ? requested : '';
  const errorText = messages.errors as Record<string, string>;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: '', contact: '', weddingDate: '', message: albumInquiry(locale, searchParams.get('album'), searchParams.get('service')), website: '', locale, templateSlug: initialTemplate,
      utmSource: searchParams.get('utm_source') ?? '', utmMedium: searchParams.get('utm_medium') ?? '', utmCampaign: searchParams.get('utm_campaign') ?? '',
    },
  });

  const fieldError = (name: keyof LeadInput) => {
    const message = errors[name]?.message;
    return message ? <p className="field-error" id={`lead-${name}-error`} role="alert">{errorText[message] ?? errorText.invalid}</p> : null;
  };

  const submit = (values: LeadInput) => {
    setServerError('');
    startTransition(async () => {
      const result = await submitLead({ ...values, turnstileToken: token });
      if (result.ok) {
        setSuccess(true);
        reset();
      } else {
        setServerError(errorText[result.message] ?? errorText.save_failed);
      }
    });
  };

  if (success) return <div className="lead-success" role="status"><h3>{messages.successTitle}</h3><p>{messages.successBody}</p></div>;

  return (
    <form className="lead-form" onSubmit={handleSubmit(submit)} noValidate>
      {serverError ? <p className="field-error" role="alert">{serverError}</p> : null}
      <div className="lead-grid">
        <div className="lead-field">
          <label htmlFor="lead-name">{messages.name} *</label>
          <input id="lead-name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'lead-name-error' : undefined} {...register('name')} />
          {fieldError('name')}
        </div>
        <div className="lead-field">
          <label htmlFor="lead-contact">{messages.contact} *</label>
          <input id="lead-contact" inputMode="tel" autoComplete="tel" placeholder={messages.contactHint} aria-invalid={Boolean(errors.contact)} aria-describedby={errors.contact ? 'lead-contact-error' : undefined} {...register('contact')} />
          {fieldError('contact')}
        </div>
        <div className="lead-field">
          <label htmlFor="lead-date">{messages.weddingDate}</label>
          <input id="lead-date" type="date" aria-invalid={Boolean(errors.weddingDate)} {...register('weddingDate')} />
          {fieldError('weddingDate')}
        </div>
        <div className="lead-field">
          <label htmlFor="lead-template">{messages.template}</label>
          <select id="lead-template" {...register('templateSlug')}>
            <option value="">{messages.templateAny}</option>
            {templates.map((template) => <option key={template.slug} value={template.slug}>{template.name}</option>)}
          </select>
        </div>
        <div className="lead-field lead-full">
          <label htmlFor="lead-message">{messages.message}</label>
          <textarea id="lead-message" rows={3} aria-invalid={Boolean(errors.message)} {...register('message')} />
          {fieldError('message')}
        </div>
      </div>
      <div className="sr-only" aria-hidden="true"><label htmlFor="lead-website">Website</label><input id="lead-website" tabIndex={-1} autoComplete="off" {...register('website')} /></div>
      <input type="hidden" {...register('utmSource')} /><input type="hidden" {...register('utmMedium')} /><input type="hidden" {...register('utmCampaign')} />
      <div className="lead-consent">
        <input id="lead-consent" type="checkbox" aria-invalid={Boolean(errors.consent)} aria-describedby="lead-consent-text" {...register('consent')} />
        <label htmlFor="lead-consent" id="lead-consent-text">{messages.consent}</label>
      </div>
      {fieldError('consent')}
      {siteKey ? <TurnstileWidget siteKey={siteKey} onToken={setToken} /> : null}
      <button className="btn lead-submit" type="submit" disabled={pending}>{pending ? messages.sending : messages.submit}</button>
      <p className="lead-privacy">{messages.privacy}</p>
    </form>
  );
}
