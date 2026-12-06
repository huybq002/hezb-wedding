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

export type ThemePreset = { id: string; name: string; theme: ThemeTokens; intentionalLowContrast?: boolean };

export const themePresets: ThemePreset[] = [
  { id: 'sky-veil', name: 'Sky Veil', theme: defaultTheme },
  { id: 'blush-rose', name: 'Blush Rose', theme: { primary: '#B83A63', primaryDeep: '#8F2447', accent: '#F28CB1', ink: '#3B1D2B', muted: '#6B4A58', bg: '#FFFFFF', surface: '#FFFFFF', ice: '#FDE8EF', mist: '#FFF3F6', blush: '#FBE3EE', onPrimary: '#FFFFFF', radius: 18 } },
  { id: 'sage-garden', name: 'Sage Garden', theme: { primary: '#2F7D5B', primaryDeep: '#1F5C42', accent: '#E6A06B', ink: '#1F3A2E', muted: '#4F6B5D', bg: '#FFFFFF', surface: '#FFFFFF', ice: '#E4F3E8', mist: '#F1F8F3', blush: '#FFE9DC', onPrimary: '#FFFFFF', radius: 16 } },
  { id: 'golden-hour', name: 'Golden Hour', theme: { primary: '#8A6420', primaryDeep: '#6B4E17', accent: '#E8C27A', ink: '#3A2B0F', muted: '#6A5A3A', bg: '#FFFFFF', surface: '#FFFFFF', ice: '#F6EBCF', mist: '#FBF5E6', blush: '#FBE3D4', onPrimary: '#FFFFFF', radius: 14 } },
  { id: 'midnight-stars', name: 'Midnight Stars', theme: { primary: '#A99BFF', primaryDeep: '#C8D2FF', accent: '#22D3EE', ink: '#EEF3FF', muted: '#B9C2E8', bg: '#0F1230', surface: '#1B1F45', ice: '#262B63', mist: '#171B3D', blush: '#3A2F78', onPrimary: '#0F1230', radius: 18 } },
];
