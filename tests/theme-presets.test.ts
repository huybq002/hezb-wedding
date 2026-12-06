import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTheme } from '../src/lib/contrast.ts';
import { defaultTheme, themePresets } from '../src/lib/theme.ts';

test('the first preset is the default theme', () => {
  assert.equal(themePresets[0].id, 'sky-veil');
  assert.deepEqual(themePresets[0].theme, defaultTheme);
});

test('preset ids are unique and there are several to choose from', () => {
  assert.ok(themePresets.length >= 4);
  assert.equal(new Set(themePresets.map((preset) => preset.id)).size, themePresets.length);
});

test('every preset passes AA unless it is flagged as intentionally low contrast', () => {
  for (const preset of themePresets) {
    if (preset.intentionalLowContrast) continue;
    assert.deepEqual(checkTheme(preset.theme), [], preset.id);
  }
});
