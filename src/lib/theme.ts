import type { ThemeTokens } from '../types/wedding.ts';

export const defaultTheme: ThemeTokens = {
  primary: '#6D5BF0',
  primaryDeep: '#4F46E5',
  accent: '#22D3EE',
  ink: '#23264A',
  muted: '#5B6478',
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  ice: '#DCEBFF',
  mist: '#EEF3FF',
  blush: '#FBE3EE',
  onPrimary: '#FFFFFF',
  radius: 16,
};

const colorKeys = ['primary', 'primaryDeep', 'accent', 'ink', 'muted', 'bg', 'surface', 'ice', 'mist', 'blush', 'onPrimary'] as const;
const cssNames: Record<(typeof colorKeys)[number], string> = {
  primary: '--primary', primaryDeep: '--primary-deep', accent: '--accent', ink: '--ink', muted: '--muted',
  bg: '--bg', surface: '--surface', ice: '--ice', mist: '--mist', blush: '--blush', onPrimary: '--on-primary',
};

export const hexColor = /^#[0-9a-fA-F]{6}$/;

/** Emits a :root block. Values that are not 6-digit hex fall back to the default, so stored data cannot inject CSS. */
export function themeToCss(theme: ThemeTokens): string {
  const parts = colorKeys.map((key) => `${cssNames[key]}:${hexColor.test(theme[key]) ? theme[key] : defaultTheme[key]}`);
  const radius = Number.isFinite(theme.radius) ? Math.min(Math.max(Math.round(theme.radius), 0), 40) : defaultTheme.radius;
  parts.push(`--radius:${radius}px`);
  return `:root{${parts.join(';')}}`;
}
