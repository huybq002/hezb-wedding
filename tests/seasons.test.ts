import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSeason, seasonSettings, seasonModes, seasonIntensities } from '../src/lib/seasons.ts';
import { themeSchema } from '../src/lib/validators/settings.ts';
import { defaultTheme } from '../src/lib/theme.ts';

test('auto season follows the Vietnam calendar, including UTC boundary', () => {
  assert.equal(resolveSeason('auto', new Date('2026-02-28T16:59:00Z')), 'winter');
  assert.equal(resolveSeason('auto', new Date('2026-02-28T17:00:00Z')), 'spring');
  assert.equal(resolveSeason('auto', new Date('2026-06-10T00:00:00Z')), 'summer');
  assert.equal(resolveSeason('auto', new Date('2026-09-10T00:00:00Z')), 'autumn');
  assert.equal(resolveSeason('auto', new Date('2026-12-10T00:00:00Z')), 'winter');
});
test('manual selection and off override the date', () => {
  for (const mode of seasonModes.filter((mode) => mode !== 'auto')) assert.equal(resolveSeason(mode, new Date('2026-12-31T00:00:00Z')), mode);
});
test('existing JSON theme remains compatible; invalid values get safe defaults', () => {
  assert.deepEqual(seasonSettings(defaultTheme), { seasonMode: 'auto', seasonIntensity: 'subtle', seasonPalette: true });
  assert.equal(themeSchema.safeParse(defaultTheme).success, true);
  for (const seasonIntensity of seasonIntensities) assert.equal(themeSchema.safeParse({ ...defaultTheme, seasonMode: 'spring', seasonIntensity, seasonPalette: false }).success, true);
  assert.equal(themeSchema.safeParse({ ...defaultTheme, seasonMode: 'invalid' }).success, false);
  assert.equal(seasonSettings({ seasonMode: 'invalid' } as never).seasonMode, 'auto');
});
