import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSiteContent } from '../src/lib/queries/site.ts';
import { fixtureItems, fixtureNav, fixtureSections, fixtureSettings } from '../src/lib/fixtures/site.ts';
import { parseItemPayload } from '../src/lib/validators/items.ts';

const raw = () => ({ settings: fixtureSettings, sections: [...fixtureSections], items: [...fixtureItems], nav: [...fixtureNav] });

test('every fixture item passes its payload schema', () => {
  for (const item of fixtureItems) assert.doesNotThrow(() => parseItemPayload(item.kind, item.payload), item.sectionKey);
});

test('empty sections are dropped except hero, popular_templates and cta', () => {
  const input = raw();
  input.items = input.items.filter((item) => item.sectionKey !== 'faq' && item.sectionKey !== 'hero');
  const keys = buildSiteContent(input, 'vi').sections.map((section) => section.key);
  assert.ok(!keys.includes('faq'));
  assert.ok(keys.includes('hero') && keys.includes('popular_templates') && keys.includes('cta'));
});

test('English resolves where present and falls back to Vietnamese per field', () => {
  const input = raw();
  input.sections = input.sections.map((section) => (section.key === 'why' ? { ...section, title: { vi: 'Tiêu đề', en: '' } } : section));
  const content = buildSiteContent(input, 'en');
  assert.equal(content.sections.find((section) => section.key === 'why')?.title, 'Tiêu đề');
  assert.equal(content.sections.find((section) => section.key === 'plans')?.title, 'Online wedding invitation pricing');
});
