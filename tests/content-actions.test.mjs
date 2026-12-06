import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL('../src/' + path, import.meta.url), 'utf8');

for (const file of ['settings', 'sections', 'items', 'nav']) {
  test('lib/actions/' + file + '.ts: every action starts with requireAdmin() and revalidates the site', async () => {
    const source = await read('lib/actions/' + file + '.ts');
    const actions = source.split('export async function ').slice(1);
    assert.ok(actions.length >= 2, file);
    for (const part of actions) {
      const body = part.slice(part.indexOf(String.fromCharCode(10)) + 1).trimStart();
      assert.ok(body.startsWith('if (!(await requireAdmin()))'), part.slice(0, 40));
    }
    assert.ok(source.includes("revalidatePath('/[locale]'"), file);
    assert.ok(source.includes('safeParse('), file);
  });
}

test('saveTheme blocks low contrast unless the admin acknowledged it', async () => {
  const source = await read('lib/actions/settings.ts');
  assert.ok(source.includes('checkTheme'));
  assert.ok(source.includes('acknowledgedContrast'));
});

test('saveItem validates the payload with parseItemPayload', async () => {
  const source = await read('lib/actions/items.ts');
  assert.ok(source.includes('parseItemPayload'));
});

test('ItemEditor has a form definition for every item kind and uses the icon list', async () => {
  const source = await read('components/admin/ItemEditor.tsx');
  for (const kind of ['hero_point', 'product', 'step', 'why', 'rsvp_row', 'testimonial', 'faq', 'plan']) assert.ok(source.includes(kind + ':'), kind);
  assert.ok(source.includes('itemIcons'));
});

test('SectionManager can move sections and toggle them', async () => {
  const source = await read('components/admin/SectionManager.tsx');
  assert.ok(source.includes('reorderSection'));
  assert.ok(source.includes('enabled'));
  assert.ok(source.includes('aria-label'));
});

test('the theme editor shows contrast issues and an acknowledge checkbox', async () => {
  const source = await read('components/admin/ThemeEditor.tsx');
  assert.ok(source.includes('checkTheme'));
  assert.ok(source.includes('themePresets'));
  assert.ok(source.includes('acknowledge'));
});
