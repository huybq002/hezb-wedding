import type { Locale } from '../i18n/routing.ts';

/** Numeric amounts are authoritative; old localized prices remain readable during migration. */
export function formatPlanPrice(plan: { amountVnd?: number | null; priceFrom?: boolean; price: string }, locale: Locale): string {
  if (typeof plan.amountVnd === 'number') {
    const amount = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency', currency: 'VND', maximumFractionDigits: 0,
    }).format(plan.amountVnd);
    return plan.priceFrom ? `${locale === 'vi' ? 'Từ' : 'From'} ${amount}` : amount;
  }
  return plan.price || (locale === 'vi' ? 'Liên hệ' : 'Contact us');
}
