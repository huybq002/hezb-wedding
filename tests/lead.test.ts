import test from 'node:test';
import assert from 'node:assert/strict';
import { leadSchema, normalizeContact } from '../src/lib/validators/lead.ts';

const valid = { name: 'Minh', contact: '0901 234 567', weddingDate: '', templateSlug: '', message: '', consent: true as const, website: '', locale: 'vi' as const };

test('normalizeContact keeps digits for phones', () => {
  assert.equal(normalizeContact('0901 234 567'), '0901234567');
  assert.equal(normalizeContact('0901.234.567'), '0901234567');
});

test('normalizeContact keeps a leading plus', () => {
  assert.equal(normalizeContact('+84 901234567'), '+84901234567');
});

test('normalizeContact leaves a zalo link untouched', () => {
  assert.equal(normalizeContact(' https://zalo.me/0901234567 '), 'https://zalo.me/0901234567');
});

test('a valid phone, +84 phone and zalo link are accepted', () => {
  assert.equal(leadSchema.safeParse(valid).success, true);
  assert.equal(leadSchema.safeParse({ ...valid, contact: '+84 901234567' }).success, true);
  assert.equal(leadSchema.safeParse({ ...valid, contact: 'https://zalo.me/0901234567' }).success, true);
});

test('consent false, an overlong message and a bad contact are rejected', () => {
  assert.equal(leadSchema.safeParse({ ...valid, consent: false }).success, false);
  assert.equal(leadSchema.safeParse({ ...valid, message: 'x'.repeat(2001) }).success, false);
  assert.equal(leadSchema.safeParse({ ...valid, contact: 'abc' }).success, false);
  assert.equal(leadSchema.safeParse({ ...valid, contact: 'https://evil.example/0901234567' }).success, false);
});

test('an empty name is rejected and a malformed date is rejected', () => {
  assert.equal(leadSchema.safeParse({ ...valid, name: '   ' }).success, false);
  assert.equal(leadSchema.safeParse({ ...valid, weddingDate: '02/01/2027' }).success, false);
  assert.equal(leadSchema.safeParse({ ...valid, weddingDate: '2027-01-02' }).success, true);
});

test('utm values are optional and bounded', () => {
  assert.equal(leadSchema.safeParse({ ...valid, utmSource: 'facebook', utmMedium: 'cpc', utmCampaign: 'launch' }).success, true);
  assert.equal(leadSchema.safeParse({ ...valid, utmSource: 'x'.repeat(201) }).success, false);
});
