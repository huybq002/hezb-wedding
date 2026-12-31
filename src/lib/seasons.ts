/** Seasonal appearance is stored alongside the editable colour tokens (theme JSONB). */
export const seasonModes = ['auto', 'spring', 'summer', 'autumn', 'winter', 'off'] as const;
export const seasonIntensities = ['subtle', 'standard', 'none'] as const;
export type SeasonMode = typeof seasonModes[number];
export type SeasonIntensity = typeof seasonIntensities[number];
export type Season = Exclude<SeasonMode, 'auto' | 'off'>;
export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const satisfies readonly Season[];
export type SeasonImages = Partial<Record<Season, string>>;

export type SeasonSettings = {
  seasonMode?: SeasonMode;
  seasonIntensity?: SeasonIntensity;
  seasonPalette?: boolean;
  seasonImages?: SeasonImages;
};

export const defaultSeasonSettings = {
  seasonMode: 'auto', seasonIntensity: 'subtle', seasonPalette: true,
} as const satisfies Required<Omit<SeasonSettings, 'seasonImages'>>;

/** Calendar-based styling, not a weather forecast. Uses Vietnam local time for everyone. */
export function resolveSeason(mode: unknown, date: Date = new Date()): Season | 'off' {
  if (mode === 'off' || mode === 'spring' || mode === 'summer' || mode === 'autumn' || mode === 'winter') return mode;
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', month: 'numeric' }).format(date));
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export function seasonSettings(settings: SeasonSettings | null | undefined): Required<Omit<SeasonSettings, 'seasonImages'>> {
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

/** Bundled defaults ensure every season works immediately on existing databases. */
export const defaultSeasonImages: Record<Season, string> = {
  spring: '/images/wedding-spring.webp',
  summer: '/images/wedding-summer.webp',
  autumn: '/images/wedding-autumn.webp',
  winter: '/images/wedding-winter.webp',
};

export function isSeasonImageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 500 || value !== value.trim() || /[\s<>"'\\]/.test(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try { const url = new URL(value); return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password; } catch { return false; }
}

export function seasonImageSettings(settings: SeasonSettings | null | undefined): Record<Season, string> {
  return Object.fromEntries(seasons.map((season) => {
    const url = settings?.seasonImages?.[season];
    return [season, isSeasonImageUrl(url) ? url : ''];
  })) as Record<Season, string>;
}

export function resolveSeasonImage(season: Season | 'off', settings: SeasonSettings | undefined, normalImage: string): string {
  return season === 'off' ? normalImage || '/images/wedding-hero.webp' : seasonImageSettings(settings)[season] || defaultSeasonImages[season];
}

/** Public preview is read-only and only accepts the four named seasons. */
export function parseSeasonPreview(value: unknown): Season | undefined {
  return seasons.find((season) => season === value);
}
