import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { sanitizeTemplateHtml } from '../src/lib/template-frame.ts';

const slugs = ['sky-veil', 'blush-pearl', 'golden-hour', 'sage-garden', 'midnight-stars', 'lilac-dream', 'rose-ribbon', 'ocean-breeze', 'vintage-letter', 'confetti-joy'];
const forbidden = ['http://', 'https://', '@import', 'fetch(', 'XMLHttpRequest', '<link', 'Georgia'];

for (const slug of slugs) {
  for (const mode of ['portrait', 'landscape']) {
    test(`${slug}.${mode} is a safe, accessible demo document`, () => {
      const path = new URL(`../templates/${slug}.${mode}.html`, import.meta.url);
      assert.ok(existsSync(path), 'file exists');
      assert.ok(statSync(path).size <= 150 * 1024, 'at most 150 KB');
      const html = readFileSync(path, 'utf8');
      assert.ok(html.includes('lang="vi"'));
      assert.ok(html.includes('prefers-reduced-motion'));
      assert.ok(html.includes('Cambria') && html.includes('Times New Roman') && html.includes('Segoe UI'));
      for (const word of forbidden) assert.equal(html.includes(word), false, `must not contain ${word}`);
      assert.ok(html.includes('Mẫu thử'));
      assert.ok(html.includes('Minh Anh') && html.includes('Gia Huy'));
      assert.equal(sanitizeTemplateHtml(html), html);
    });
  }
}

test('manifest lists exactly the ten slugs with required fields', () => {
  const manifest = JSON.parse(readFileSync(new URL('../templates/manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest.map((entry) => entry.slug).sort(), [...slugs].sort());
  for (const entry of manifest) {
    assert.ok(entry.name.vi && entry.name.en && entry.category && entry.colorLabel && Array.isArray(entry.tags) && typeof entry.featured === 'boolean');
  }
});

test('generated seed has ten idempotent template inserts and sanitised HTML', () => {
  const seed = readFileSync(new URL('../../supabase/seed_wedding.sql', import.meta.url), 'utf8');
  const inserts = seed.match(/insert into public[.]wedding_templates/g) ?? [];
  assert.equal(inserts.length, 10);
  assert.equal((seed.match(/on conflict [(]slug[)] do update/g) ?? []).length >= 11, true, 'templates and categories are idempotent');
  for (const table of ['wedding_settings', 'wedding_categories', 'wedding_sections', 'wedding_items', 'wedding_nav_links']) assert.ok(seed.includes(`public.${table}`), table);
  const blocks = [...seed.matchAll(/[$]html[$]([\s\S]*?)[$]html[$]/g)].map((match) => match[1]);
  assert.equal(blocks.length, 20);
  for (const block of blocks) assert.equal(sanitizeTemplateHtml(block), block);
  assert.equal(seed.includes('Georgia'), false);
});
