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

test('each season has a distinct bundled image and image overrides are independent', async () => {
  const { seasons, defaultSeasonImages, resolveSeasonImage, parseSeasonPreview } = await import('../src/lib/seasons.ts');
  const theme = { ...defaultTheme, seasonImages: { spring: 'https://example.com/spring.webp', summer: '' } };
  assert.equal(new Set(Object.values(defaultSeasonImages)).size, 4);
  for (const season of seasons) {
    const actual = resolveSeasonImage(season, theme, '/images/normal.webp');
    assert.equal(actual, season === 'spring' ? theme.seasonImages.spring : defaultSeasonImages[season]);
    assert.equal(parseSeasonPreview(season), season);
  }
  assert.equal(resolveSeasonImage('off', theme, '/images/normal.webp'), '/images/normal.webp');
  assert.equal(parseSeasonPreview(['spring']), undefined);
  assert.equal(parseSeasonPreview('unknown'), undefined);
});

test('season image settings survive database JSON round-trip and reject unsafe URLs', () => {
  const theme = { ...defaultTheme, seasonMode: 'autumn', seasonImages: { spring: '/images/spring.webp', summer: 'https://example.com/summer.webp', autumn: '', winter: '/images/winter.webp' } };
  const stored = JSON.parse(JSON.stringify(theme));
  assert.deepEqual(themeSchema.parse(stored), theme);
  for (const url of ['javascript:alert(1)', '//example.com/a', 'https://user:pass@example.com/a', 'data:image/png;base64,AA', 'http://example.com/a']) {
    assert.equal(themeSchema.safeParse({ ...theme, seasonImages: { spring: url } }).success, false);
  }
  assert.equal(themeSchema.safeParse({ ...theme, seasonImages: { extra: '/images/a.webp' } }).success, false);
});
