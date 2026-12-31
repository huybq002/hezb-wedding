import type { SeasonSettings } from '../lib/seasons.ts';
import type { LocalizedText, Resolved } from '../lib/i18n-content.ts';

export type { LocalizedText };

export type ThemeTokens = SeasonSettings & {
  primary: string;
  primaryDeep: string;
  accent: string;
  ink: string;
  muted: string;
  bg: string;
  surface: string;
  ice: string;
  mist: string;
  blush: string;
  onPrimary: string;
  radius: number;
};

export type ItemKind = 'hero_point' | 'product' | 'step' | 'why' | 'rsvp_row' | 'testimonial' | 'faq' | 'plan';
export type SectionKind = 'hero' | 'products' | 'popular_templates' | 'steps' | 'why' | 'plans' | 'faq' | 'cta';
export type NavGroup = 'header' | 'footer_explore' | 'footer_support' | 'footer_occasions';

export type ItemIcon =
  | 'heart' | 'mail' | 'music' | 'calendar' | 'map-pin' | 'gift' | 'camera' | 'users'
  | 'sparkles' | 'clock' | 'palette' | 'share' | 'check-circle' | 'message-circle';

export type ItemPayloadRaw =
  | { kind: 'hero_point'; text: LocalizedText }
  | { kind: 'product'; title: LocalizedText; body: LocalizedText; icon: ItemIcon; link: string; badge: LocalizedText; imageUrl?: string }
  | { kind: 'step'; title: LocalizedText; body: LocalizedText; icon: ItemIcon; tagLabel: LocalizedText }
  | { kind: 'why'; title: LocalizedText; body: LocalizedText; icon: ItemIcon }
  | { kind: 'rsvp_row'; guest: LocalizedText; status: 'ok' | 'wait' | 'no'; note: LocalizedText }
  | { kind: 'testimonial'; name: LocalizedText; quote: LocalizedText; avatarUrl: string }
  | { kind: 'faq'; question: LocalizedText; answer: LocalizedText }
  | { kind: 'plan'; name: LocalizedText; price: LocalizedText; amountVnd?: number | null; priceFrom?: boolean; duration: LocalizedText; features: LocalizedText[]; highlighted: boolean; badge: LocalizedText };

/** Payload as stored in jsonb: the `kind` discriminator lives on the item, not inside the payload. */
export type StoredPayload<K extends ItemKind = ItemKind> = K extends ItemKind ? Omit<Extract<ItemPayloadRaw, { kind: K }>, 'kind'> : never;
export type ItemPayload = Resolved<StoredPayload>;

export type SiteItem = { id: string; kind: ItemKind; sortOrder: number; payload: ItemPayload };

export type SiteSection = {
  id: string;
  key: string;
  kind: SectionKind;
  enabled: boolean;
  sortOrder: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  items: SiteItem[];
};

export type NavLink = { id: string; group: NavGroup; label: string; href: string; sortOrder: number };

export type SiteSettings = {
  theme: ThemeTokens;
  heroImageUrl: string;
  zaloUrl: string;
  phone: string;
  showZalo: boolean;
  showPhone: boolean;
  heartsEnabled: boolean;
  envelopeEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
  copyright: string;
};

export type TemplateView = {
  id: string;
  slug: string;
  name: string;
  category: { slug: string; name: string } | null;
  colorLabel: string;
  tags: string[];
  htmlPortrait: string | null;
  htmlLandscape: string | null;
  thumbnailUrl: string;
  likes: number;
  views: number;
  isFeatured: boolean;
};

export type SiteContent = { settings: SiteSettings; sections: SiteSection[]; nav: NavLink[] };
