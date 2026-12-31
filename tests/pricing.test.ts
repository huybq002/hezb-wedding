import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPlanPrice } from '../src/lib/pricing.ts';

test('numeric plan price wins over legacy localized text, without currency conversion', () => {
  assert.match(formatPlanPrice({ amountVnd: 299000, priceFrom: true, price: 'old' }, 'vi'), /^Từ 299\.000\s*₫$/);
  assert.match(formatPlanPrice({ amountVnd: 599000, price: 'old' }, 'en'), /599,000/);
  assert.match(formatPlanPrice({ amountVnd: 0, price: 'old' }, 'vi'), /^0\s*₫$/);
  assert.equal(formatPlanPrice({ amountVnd: null, price: '' }, 'vi'), 'Liên hệ');
  assert.equal(formatPlanPrice({ price: 'từ 299k' }, 'vi'), 'từ 299k');
});
