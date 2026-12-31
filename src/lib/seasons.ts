/** Seasonal appearance is stored alongside the editable colour tokens (theme JSONB). */
export const seasonModes = ['auto', 'spring', 'summer', 'autumn', 'winter', 'off'] as const;
export const seasonIntensities = ['subtle', 'standard', 'none'] as const;
export type SeasonMode = typeof seasonModes[number];
export type SeasonIntensity = typeof seasonIntensities[number];
export type Season = Exclude<SeasonMode, 'auto' | 'off'>;

export type SeasonSettings = {
  seasonMode?: SeasonMode;
  seasonIntensity?: SeasonIntensity;
  seasonPalette?: boolean;
};

export const defaultSeasonSettings = {
  seasonMode: 'auto', seasonIntensity: 'subtle', seasonPalette: true,
} as const satisfies Required<SeasonSettings>;

/** Calendar-based styling, not a weather forecast. Uses Vietnam local time for everyone. */
export function resolveSeason(mode: unknown, date: Date = new Date()): Season | 'off' {
  if (mode === 'off' || mode === 'spring' || mode === 'summer' || mode === 'autumn' || mode === 'winter') return mode;
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', month: 'numeric' }).format(date));
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export function seasonSettings(settings: SeasonSettings | null | undefined): Required<SeasonSettings> {
  return {
    seasonMode: seasonModes.find((mode) => mode === settings?.seasonMode) ?? defaultSeasonSettings.seasonMode,
    seasonIntensity: seasonIntensities.find((intensity) => intensity === settings?.seasonIntensity) ?? defaultSeasonSettings.seasonIntensity,
    seasonPalette: typeof settings?.seasonPalette === 'boolean' ? settings.seasonPalette : defaultSeasonSettings.seasonPalette,
  };
}

export const seasonSwatches: Record<Season, { light: string; dark: string; tint: string }> = {
  spring: { light: '#FAD5DF', dark: '#9A4360', tint: '#743A54' },
  summer: { light: '#FFF1BB', dark: '#796020', tint: '#6B642C' },
  autumn: { light: '#FAD1A9', dark: '#985327', tint: '#70412A' },
  winter: { light: '#DFEDFF', dark: '#48658A', tint: '#334E70' },
};
