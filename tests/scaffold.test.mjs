import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => access(new URL(`../${path}`, import.meta.url)).then(() => true, () => false);

test('package pins the shared framework versions and scripts', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.dependencies.next, '16.4.6');
  assert.equal(pkg.dependencies.zod, '4.6.7');
  assert.equal(pkg.dependencies['next-intl'], '4.14.8');
  for (const script of ['dev', 'build', 'lint', 'typecheck', 'test', 'test:e2e', 'deploy']) assert.ok(pkg.scripts[script], script);
});

test('worker is named wedding with its own rate limit namespace', async () => {
  const wrangler = await read('wrangler.jsonc');
  assert.match(wrangler, /"name":\s*"wedding"/);
  assert.match(wrangler, /"workers_dev":\s*true/);
  assert.match(wrangler, /WEDDING_RATE_LIMITER/);
  assert.doesNotMatch(wrangler, /"namespace_id":\s*"1001"/);
});

test('fonts load the vietnamese subset and Georgia is never used', async () => {
  const fonts = await read('src/lib/fonts.ts');
  const subsets = fonts.match(/subsets:\s*\[[^\]]*\]/g) ?? [];
  assert.ok(subsets.length >= 2);
  for (const subset of subsets) assert.match(subset, /'vietnamese'/);
  const css = await read('src/app/globals.css');
  assert.doesNotMatch(fonts + css, /Georgia/);
  assert.match(css, /Cambria/);
});

test('globals.css defines the Sky Veil tokens', async () => {
  const css = await read('src/app/globals.css');
  const expected = { '--primary': '#6D5BF0', '--primary-deep': '#4F46E5', '--accent': '#22D3EE', '--ink': '#23264A', '--muted': '#5f6688', '--bg': '#ffffff', '--surface': '#ffffff', '--ice': '#DCEBFF', '--mist': '#EEF3FF', '--blush': '#F9A8C9' };
  for (const [name, value] of Object.entries(expected)) assert.match(css, new RegExp(name + ': *' + value, 'i'), name);
  assert.match(css, /--radius:/);
});

test('logo assets exist without embedded provenance metadata', async () => {
  for (const file of ['hezb-wedding-logo-light.svg', 'hezb-wedding-logo-dark.svg', 'hezb-wedding-mark.svg']) {
    assert.ok(await exists(`public/brand/${file}`), file);
    assert.doesNotMatch(await read(`public/brand/${file}`), /c2pa/i);
  }
  assert.ok(await exists('public/favicon.svg'));
});

test('locales: vi and en message files share the same keys and routing defaults to vi', async () => {
  const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => typeof child === 'object' && child ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`]);
  const vi = JSON.parse(await read('messages/vi.json'));
  const en = JSON.parse(await read('messages/en.json'));
  assert.deepEqual(keys(vi).sort(), keys(en).sort());
  const routing = await read('src/i18n/routing.ts');
  assert.match(routing, /defaultLocale[^=]*=\s*'vi'/);
  assert.match(routing, /'en'/);
});

test('env files are ignored and the wedding middleware redirects the bare path to /vi', async () => {
  assert.match(await read('.gitignore'), /\.env\*/);
  const middleware = await read('src/middleware.ts');
  assert.match(middleware, /\/vi/);
});
