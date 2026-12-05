import test from 'node:test';
import assert from 'node:assert/strict';
import { isLocalizedText, pickLocale, resolveDeep } from '../src/lib/i18n-content.ts';

test('pickLocale returns the requested language', () => {
  assert.equal(pickLocale({ vi: 'Xin chào', en: 'Hello' }, 'en'), 'Hello');
  assert.equal(pickLocale({ vi: 'Xin chào', en: 'Hello' }, 'vi'), 'Xin chào');
});

test('pickLocale falls back to Vietnamese when English is empty or blank', () => {
  assert.equal(pickLocale({ vi: 'Xin chào', en: '' }, 'en'), 'Xin chào');
  assert.equal(pickLocale({ vi: 'Xin chào', en: '   ' }, 'en'), 'Xin chào');
});

test('isLocalizedText only accepts exactly vi and en strings', () => {
  assert.equal(isLocalizedText({ vi: 'a', en: 'b' }), true);
  assert.equal(isLocalizedText({ vi: 'a' }), false);
  assert.equal(isLocalizedText({ vi: 'a', en: 'b', fr: 'c' }), false);
  assert.equal(isLocalizedText('a'), false);
});

test('resolveDeep resolves nested localized values and leaves other values alone', () => {
  const input = { title: { vi: 'Tiêu đề', en: 'Title' }, count: 3, list: [{ vi: 'Một', en: '' }], nested: { flag: true, label: { vi: 'Nhãn', en: 'Label' } } };
  assert.deepEqual(resolveDeep(input, 'en'), { title: 'Title', count: 3, list: ['Một'], nested: { flag: true, label: 'Label' } });
});
