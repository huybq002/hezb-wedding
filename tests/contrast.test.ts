import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTheme, contrastRatio } from '../src/lib/contrast.ts';
import { defaultTheme, themeToCss } from '../src/lib/theme.ts';

test('contrastRatio of black on white is 21', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff') * 100) / 100, 21);
});

test('the default theme passes every AA pair', () => {
  assert.deepEqual(checkTheme(defaultTheme), []);
});

test('white on light violet is reported as an onPrimary-primary issue', () => {
  const issues = checkTheme({ ...defaultTheme, onPrimary: '#ffffff', primary: '#8B7CF6' });
  assert.ok(issues.some((issue) => issue.pair === 'onPrimary-primary' && issue.ratio < 4.5));
});

test('themeToCss emits a :root block with every token', () => {
  const css = themeToCss(defaultTheme);
  assert.ok(css.startsWith(':root{'));
  for (const name of ['--primary', '--primary-deep', '--accent', '--ink', '--muted', '--bg', '--surface', '--ice', '--mist', '--blush', '--on-primary', '--radius']) assert.ok(css.includes(name + ':'), name);
});

test('themeToCss never lets a malformed value break out of the stylesheet', () => {
  const css = themeToCss({ ...defaultTheme, primary: 'red;}</style><script>x</script>' });
  assert.ok(!css.includes('<'));
  assert.ok(css.includes('--primary:' + defaultTheme.primary));
});
