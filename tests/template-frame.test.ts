import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, MAX_TEMPLATE_BYTES, buildSrcdoc, sanitizeTemplateHtml, scaleToFit, validateTemplateHtml } from '../src/lib/template-frame.ts';

test('frame sizes and byte cap match the spec', () => {
  assert.deepEqual(FRAMES, { portrait: { width: 360, height: 640 }, landscape: { width: 1280, height: 720 } });
  assert.equal(MAX_TEMPLATE_BYTES, 512000);
});

test('empty html is rejected', () => {
  assert.deepEqual(validateTemplateHtml(''), { ok: false, message: 'Template HTML is empty' });
  assert.equal(validateTemplateHtml('   ').ok, false);
});

test('html over 500 KB is rejected with a size message', () => {
  const result = validateTemplateHtml('x'.repeat(600_000));
  assert.equal(result.ok, false);
  assert.match(result.ok ? '' : result.message, /size|KB/i);
});

test('multi-byte text is measured in bytes, not characters', () => {
  assert.equal(validateTemplateHtml('ế'.repeat(200_000)).ok, false);
});

test('sanitize strips base and meta refresh in any case', () => {
  const out = sanitizeTemplateHtml('<BASE href="//evil"><META HTTP-EQUIV="Refresh" content="0;url=//evil"><p>x</p>');
  assert.equal(out, '<p>x</p>');
});

test('buildSrcdoc puts the CSP meta first inside head', () => {
  const doc = buildSrcdoc('<p>x</p>', 'abc.supabase.co');
  const head = doc.slice(doc.indexOf('<head>') + 6);
  assert.ok(head.startsWith('<meta http-equiv="Content-Security-Policy"'));
  for (const rule of ["default-src 'none'", "connect-src 'none'", 'img-src data: blob: https://abc.supabase.co']) assert.ok(doc.includes(rule), rule);
  assert.ok(doc.includes('<p>x</p>'));
});

test('buildSrcdoc keeps one CSP meta before an existing title', () => {
  const doc = buildSrcdoc('<!doctype html><html><head><title>t</title></head><body>b</body></html>', 'abc.supabase.co');
  assert.equal(doc.split('Content-Security-Policy').length - 1, 1);
  assert.ok(doc.indexOf('Content-Security-Policy') < doc.indexOf('<title>'));
});

test('buildSrcdoc removes base and refresh before injecting', () => {
  const doc = buildSrcdoc('<html><head><base href="//evil"></head><body>b</body></html>', 'abc.supabase.co');
  assert.ok(!/<base/i.test(doc));
});

test('scaleToFit scales down and never up', () => {
  assert.equal(scaleToFit(1280, 640), 0.5);
  assert.equal(scaleToFit(360, 500), 1);
  assert.equal(scaleToFit(360, 0), 1);
});

test('CSP is injected into the real head, not <header> or a commented head', async () => {
  const { buildSrcdoc } = await import('../src/lib/template-frame.ts');
  const a = buildSrcdoc('<html><body><header class="x">hi</header></body></html>', 'h.test');
  assert.ok(a.indexOf('Content-Security-Policy') < a.indexOf('<body'), 'CSP before body');
  const b = buildSrcdoc('<html><!-- <head> --><head><title>t</title></head><body></body></html>', 'h.test');
  assert.ok(b.indexOf('Content-Security-Policy') < b.indexOf('<title>'));
  assert.equal((b.match(/Content-Security-Policy/g) ?? []).length, 1);
});

test('sanitizer strips refresh meta written with spaces around =', async () => {
  const { sanitizeTemplateHtml } = await import('../src/lib/template-frame.ts');
  assert.equal(sanitizeTemplateHtml('<meta http-equiv = "refresh" content="0;url=x">a'), 'a');
});
