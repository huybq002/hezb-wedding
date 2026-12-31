import { z } from 'zod';
import { seasonModes, seasonIntensities, isSeasonImageUrl } from '../seasons.ts';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex colour such as #6D5BF0');
const localized = z.object({ vi: z.string().max(500), en: z.string().max(500) }).strict();
const url = z.string().trim().max(500).refine((value) => value === '' || /^https?:[/][/]/.test(value) || value.startsWith('/'), 'Use an https link');

const seasonImage = z.string().trim().max(500).refine((value) => value === '' || isSeasonImageUrl(value), 'Use a valid HTTPS image link or a local path').optional();

export const themeSchema = z.object({
  primary: hex, primaryDeep: hex, accent: hex, ink: hex, muted: hex, bg: hex, surface: hex, ice: hex, mist: hex, blush: hex, onPrimary: hex,
  radius: z.number().int().min(0).max(40),
  seasonMode: z.enum(seasonModes).optional(),
  seasonIntensity: z.enum(seasonIntensities).optional(),
  seasonPalette: z.boolean().optional(),
  seasonImages: z.object({ spring: seasonImage, summer: seasonImage, autumn: seasonImage, winter: seasonImage }).strict().optional(),
}).strict();

export const settingsSchema = z.object({
  heroImageUrl: url,
  zaloUrl: url,
  phone: z.string().trim().max(30),
  showZalo: z.boolean(),
  showPhone: z.boolean(),
  heartsEnabled: z.boolean(),
  envelopeEnabled: z.boolean(),
  seoTitle: localized,
  seoDescription: localized,
  copyright: localized,
}).strict();

export type SettingsInput = z.infer<typeof settingsSchema>;

const sectionText = z.object({ vi: z.string().max(300), en: z.string().max(300) }).strict();

export const sectionSchema = z.object({
  key: z.string().trim().regex(/^[a-z0-9_]+$/, 'Key must be lowercase letters, numbers and underscores'),
  kind: z.enum(['hero', 'products', 'popular_templates', 'steps', 'why', 'plans', 'faq', 'cta']),
  enabled: z.boolean(),
  sortOrder: z.number().int().min(0).max(10000),
  eyebrow: sectionText,
  title: sectionText,
  subtitle: z.object({ vi: z.string().max(600), en: z.string().max(600) }).strict(),
}).strict();

export const navLinkSchema = z.object({
  group: z.enum(['header', 'footer_explore', 'footer_support', 'footer_occasions']),
  label: z.object({ vi: z.string().trim().min(1).max(60), en: z.string().max(60) }).strict(),
  href: z.string().trim().min(1).max(300).refine((value) => value.startsWith('/') || value.startsWith('#') || /^https?:[/][/]/.test(value), 'Use a path starting with /, an anchor starting with #, or an https link'),
  sortOrder: z.number().int().min(0).max(10000),
  enabled: z.boolean(),
}).strict();
