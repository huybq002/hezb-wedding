import test from 'node:test';
import assert from 'node:assert/strict';
import { itemIcons, parseItemPayload } from '../src/lib/validators/items.ts';

const loc = (vi: string, en = '') => ({ vi, en });

test('a valid plan payload parses', () => {
  const payload = parseItemPayload('plan', { name: loc('Cơ bản', 'Basic'), price: loc('từ 299k', 'from 299k'), duration: loc('6 tháng', '6 months'), features: [loc('Nhạc nền', 'Music')], highlighted: false, badge: loc('') });
  assert.equal((payload as { highlighted: boolean }).highlighted, false);
});

test('a faq with an empty Vietnamese question is rejected', () => {
  assert.throws(() => parseItemPayload('faq', { question: loc(''), answer: loc('x') }));
});

test('a product with an icon outside the fixed list is rejected', () => {
  assert.ok(itemIcons.length >= 8);
  assert.throws(() => parseItemPayload('product', { title: loc('T'), body: loc('B'), icon: 'not-an-icon', link: '/x', badge: loc('') }));
  assert.doesNotThrow(() => parseItemPayload('product', { title: loc('T'), body: loc('B'), icon: itemIcons[0], link: '/x', badge: loc('') }));
});

test('rsvp rows only accept known statuses', () => {
  assert.throws(() => parseItemPayload('rsvp_row', { guest: loc('A'), status: 'maybe', note: loc('') }));
});

test('numeric VND prices accept whole nonnegative amounts and preserve quote-only plans', () => {
  const base = { name: loc('Gói'), price: loc('Liên hệ'), duration: loc(''), features: [], highlighted: false, badge: loc('') };
  assert.equal(parseItemPayload('plan', { ...base, amountVnd: 299000, priceFrom: true }).amountVnd, 299000);
  assert.equal(parseItemPayload('plan', { ...base, amountVnd: null }).amountVnd, null);
  for (const amountVnd of [-1, 1.5, '299000']) assert.throws(() => parseItemPayload('plan', { ...base, amountVnd }));
});
