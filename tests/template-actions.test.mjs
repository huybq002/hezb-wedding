import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { templateInputSchema } from '../src/lib/validators/template.ts';

const read = (path) => readFile(new URL('../src/' + path, import.meta.url), 'utf8');

async function exportedActions(path) {
  const source = await read(path);
  return source.split('export async function ').slice(1);
}

for (const file of ['lib/actions/templates.ts', 'lib/actions/categories.ts']) {
  test(file + ': every exported action starts with requireAdmin()', async () => {
    const actions = await exportedActions(file);
    assert.ok(actions.length >= 3, file);
    for (const part of actions) {
      const body = part.slice(part.indexOf(String.fromCharCode(10)) + 1).trimStart();
      assert.ok(body.startsWith('if (!(await requireAdmin()))'), part.slice(0, 40));
    }
  });
}

test('template actions validate, sanitise, size-check both documents and revalidate public paths', async () => {
  const source = await read('lib/actions/templates.ts');
  for (const needle of ['templateInputSchema', 'sanitizeTemplateHtml', 'validateTemplateHtml', 'htmlPortrait', 'htmlLandscape']) assert.ok(source.includes(needle), needle);
  for (const path of ["'/[locale]'", "'/[locale]/templates'", "'/[locale]/templates/[slug]'"]) assert.ok(source.includes(path), path);
  assert.match(source, /23505/);
});

test('category actions validate with the shared schema and revalidate', async () => {
  const source = await read('lib/actions/categories.ts');
  assert.ok(source.includes('categoryInputSchema'));
  assert.ok(source.includes('revalidatePath('));
});

test('a template with neither document is rejected by the shared schema', () => {
  const base = { slug: 'a-b', name: { vi: 'Tên', en: '' }, categoryId: null, colorLabel: 'blue', tags: [], htmlPortrait: null, htmlLandscape: null, thumbnailUrl: '', isFeatured: false, isPublished: false, sortOrder: 0 };
  assert.equal(templateInputSchema.safeParse(base).success, false);
  assert.equal(templateInputSchema.safeParse({ ...base, htmlLandscape: '<p>x</p>' }).success, true);
});

test('the editor previews both orientations and warns when one is missing', async () => {
  const source = await read('components/admin/TemplateEditor.tsx');
  assert.ok((source.match(/<TemplateFrame/g) ?? []).length >= 2);
  assert.ok(source.includes('missingOrientation'));
  assert.ok(source.includes('useFormGuard'));
});

test('the uploader targets wedding-media and keeps the optimisation limits', async () => {
  const uploader = await read('components/admin/ImageUploader.tsx');
  assert.ok(uploader.includes("'wedding-media'"));
  const optimiser = await read('lib/image-optimization.ts');
  assert.ok(optimiser.includes('20 * 1024 * 1024'));
  assert.ok(optimiser.includes('5 * 1024 * 1024'));
});
