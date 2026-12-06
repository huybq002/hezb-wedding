import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL('../src/' + path, import.meta.url), 'utf8');

test('the iframe is sandboxed to allow-scripts only and uses srcDoc', async () => {
  const source = await read('components/site/TemplateFrame.tsx');
  assert.match(source, /sandbox="allow-scripts"/);
  assert.match(source, /srcDoc=/);
  assert.doesNotMatch(source, /allow-same-origin/);
});

test('the frame shows a fallback message when there is no html', async () => {
  const source = await read('components/site/TemplateFrame.tsx');
  assert.match(source, /html === null|!html/);
  assert.match(source, /noPreview/);
});

test('the detail page renders the toggle, the QR and the consult link with the template slug', async () => {
  const source = await read('app/[locale]/templates/[slug]/page.tsx');
  assert.match(source, /FrameToggle/);
  assert.match(source, /QrPreview/);
  assert.match(source, /template=/);
  assert.match(source, /#contact/);
});

test('the gallery filters by category and colour on the server', async () => {
  const source = await read('app/[locale]/templates/page.tsx');
  assert.match(source, /searchParams/);
  assert.match(source, /categorySlug/);
  assert.match(source, /colorLabel/);
});

test('the frame toggle is a keyboard-operable tablist', async () => {
  const source = await read('components/site/FrameToggle.tsx');
  assert.match(source, /role="tablist"/);
  assert.match(source, /ArrowRight/);
});
