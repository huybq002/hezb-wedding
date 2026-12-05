import type { ThemeTokens } from '../types/wedding.ts';

export type ContrastIssue = { pair: 'text-bg' | 'text-surface' | 'onPrimary-primary' | 'link-bg'; ratio: number; required: 4.5 };

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two 6-digit hex colours. */
export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Returns one issue per text/background pair below WCAG AA (4.5:1). */
export function checkTheme(theme: ThemeTokens): ContrastIssue[] {
  const pairs: [ContrastIssue['pair'], string, string][] = [
    ['text-bg', theme.ink, theme.bg],
    ['text-surface', theme.ink, theme.surface],
    ['onPrimary-primary', theme.onPrimary, theme.primary],
    ['link-bg', theme.primaryDeep, theme.bg],
  ];
  const issues: ContrastIssue[] = [];
  for (const [pair, fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < 4.5) issues.push({ pair, ratio, required: 4.5 });
  }
  return issues;
}
