import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('queries fall back to fixtures only when the backend is missing', () => {
  const site = read('src/lib/queries/site.ts');
  const templates = read('src/lib/queries/templates.ts');
  assert.equal(site.includes('if (sectionRows.length === 0) return null'), false);
  assert.ok(site.includes('throw new Error'));
  assert.ok(templates.includes('throw new Error'));
  assert.equal(/data.length > 0/.test(templates), false);
});

test('server actions accept two large template orientations', () => {
  assert.match(read('next.config.ts'), /bodySizeLimit: '4mb'/);
});

test('lead form text colours do not depend on theme ink over white', () => {
  const css = read('src/app/globals.css');
  const line = css.split('\n').find((l) => l.startsWith(".lead-form input:not([type='checkbox'])"));
  assert.ok(line && line.includes('color: #0F172A'));
  assert.equal(/[.]lead-submit [{][^}]*var[(]--primary-deep/.test(css), false);
  assert.match(css, /[.]cta a:focus-visible[^}]*outline-color: #fff/);
});
