import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const admin = readdirSync(new URL('../src/components/admin', import.meta.url)).map((f) => read(`src/components/admin/${f}`)).join('');

test('selects use the customizable picker with a styled fallback', () => {
  const css = read('src/app/globals.css');
  assert.ok(css.includes('appearance: base-select') && css.includes('::picker(select)'));
});

test('admin uses the in-app dialog and Vietnamese upload copy', () => {
  assert.equal(admin.includes('window.confirm'), false);
  assert.equal(admin.includes('Click to choose'), false);
});

test('active filter chip is visible', () => {
  assert.ok(read('src/app/globals.css').includes(".chips a[aria-current='page']"));
});

test('mobile keeps the menu reachable and admin does not overflow', () => {
  assert.ok(read('src/components/site/Header.tsx').includes('popoverTarget="mobile-menu"'));
  assert.ok(read('src/app/globals.css').includes('.admin-shell { grid-template-columns: minmax(0, 1fr); }'));
});
