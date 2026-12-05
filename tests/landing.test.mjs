import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../src/', import.meta.url).pathname.replace(/^[/]([A-Za-z]:)/, '$1');
const read = (path) => readFile(join(root, path), 'utf8');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

test('the localized page loads site content and renders sections through the registry', async () => {
  const page = await read('app/[locale]/page.tsx');
  assert.match(page, /getSiteContent[(]/);
  assert.match(page, /SectionRenderer/);
});

test('the section registry handles every section kind', async () => {
  const renderer = await read('components/site/SectionRenderer.tsx');
  for (const kind of ['hero', 'products', 'popular_templates', 'steps', 'why', 'plans', 'faq', 'cta']) assert.ok(renderer.includes("'" + kind + "'"), kind);
});

test('no site component hard-codes a long Vietnamese sentence', async () => {
  const vietnamese = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i;
  const files = (await walk(join(root, 'components/site'))).filter((file) => file.endsWith('.tsx'));
  assert.ok(files.length > 5);
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    for (const match of source.matchAll(/(['"`])([^'"`\n]{41,})\1/g)) assert.ok(!vietnamese.test(match[2]), file + ': ' + match[2]);
  }
});

test('the hearts layer is hidden from assistive tech and respects reduced motion', async () => {
  const hearts = await read('components/site/HeartsLayer.tsx');
  assert.match(hearts, /aria-hidden/);
  assert.match(hearts, /prefers-reduced-motion/);
});
