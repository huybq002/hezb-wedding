# Hezb Wedding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `wedding.hezb.workers.dev`: a Hezb-branded landing and template-gallery site for online wedding invitations, with a Supabase-backed admin that edits all content, theme, templates and consultation leads.

**Architecture:** A separate Next.js app in `wedding/` (own `package.json`, own Cloudflare Worker `wedding` through OpenNext) that shares the existing Supabase project, keys and `public.admins`. Landing sections and items are rows in Supabase rendered by a section registry; templates are HTML text shown in sandboxed iframes inside phone (9:16) and laptop (16:9) frames. Public reads use the cookie-free client; every admin mutation calls `requireAdmin()`, validates with zod, and revalidates public paths.

**Tech Stack:** Next.js 16.4.6 (App Router, TypeScript strict), React 19.3, pnpm 9, Tailwind CSS, shadcn/ui, lucide-react, `@supabase/supabase-js`, `@supabase/ssr`, `react-hook-form`, `zod` 4.6.7, `@opennextjs/cloudflare`, Wrangler. Tests: `node:test` for pure TypeScript modules (run with `node --experimental-strip-types --test`, relative imports end in `.ts`) plus contract tests that read source files, and Playwright for browser flows. A QR library is the only addition and needs a recorded technical decision (Task 4).

**Spec:** `docs/superpowers/specs/2026-12-05-hezb-wedding-design.md` (read it first). The visual reference is `.superpowers/brainstorm/443-1796471991/content/wedding-preview-v3.html`.

## Global Constraints

- Project lives in `wedding/`; Worker name `wedding`, `workers_dev: true`; public URL `https://wedding.hezb.workers.dev`; base URL comes from `NEXT_PUBLIC_SITE_URL`.
- Same Next.js (16.4.6) and zod (4.6.7) versions as the main site; no new provider, paid service or dependency outside the stack list without an entry in `wedding/TECHNICAL_DECISIONS.md`.
- TypeScript strict, never `any`. Public Supabase queries live in `wedding/src/lib/queries/` and use the cookie-free client; admin uses the server client.
- Never expose a service-role key to the browser or commit a secret. Keys are copied from the repository-root `.env.production.local` into `wedding/.env.production.local` (git-ignored); never print them.
- Schema changes only through a new migration: `supabase/migrations/0005_wedding.sql` (shared folder, follows `0004_blog.sql`). Never edit an applied migration.
- Public reads return published rows only. RLS: public read of published rows; anonymous insert on `wedding_leads` with no select (and no `.select()` after insert); admin all through `public.is_admin()`; admins are the existing `public.admins`.
- The generic `wedding_items` table supersedes the separate products, steps, FAQs, plans and testimonials tables named earlier in the spec.
- Colour mood Sky Veil: pure white, ice blue `#DCEBFF`, mist `#EEF3FF`, lilac `#8B7CF6`, deep lilac `#6D5BF0`, cyan `#22D3EE`, ink `#23264A`, muted `#5f6688`, blush `#F9A8C9`. Logo Soft Seal: Hezb hexagon, white face, lilac-to-cyan gradient edge, lilac H with cyan diagonal, small blush heart at top right, wordmark "Hezb" with italic serif "wedding".
- Text-bearing colour pairs must meet WCAG AA 4.5:1. White text on lilac `#8B7CF6` or cyan does not (about 3.4:1 and lower), so buttons use `primaryDeep`/`primary` solids or gradients whose both stops pass AA; cyan is decorative only.
- Fonts load through `next/font` with the `vietnamese` subset (headline serif Playfair Display or Lora, body Inter). Every fallback stack names fonts covering Vietnamese (Cambria, Times New Roman, Segoe UI). Georgia is never used.
- Template iframe: `sandbox="allow-scripts"` only (never same-origin, top navigation, forms or popups); server injects a CSP meta first in `srcdoc` allowing no network except `data:`/`blob:` assets and `https:` images from the Supabase Storage host; max 500 KB per HTML document; `<base>` and `<meta http-equiv="refresh">` are stripped.
- Bilingual `vi` (default) and `en` with `next-intl` and `/[locale]` routes; UI strings in `wedding/messages/{vi,en}.json`; editable content stored as jsonb `{vi, en}` with field-level fallback to `vi` (`LocalizedText`, `pickLocale`); copy lives in data or message files, not components. Effects respect `prefers-reduced-motion`; hearts are `aria-hidden`.
- Rate limit: `wedding/wrangler.jsonc` declares its own `ratelimits` binding (`namespace_id` different from the main site's `1001`, 5 requests per 60 s) used for lead, login, view and like actions. Turnstile sits behind an env flag, off by default. Email notification off.
- Media: bucket `wedding-media` (public read, admin write, 5 MB, JPEG/PNG/WebP/AVIF).
- Windows builds fail on OpenNext symlinks (`EPERM`); deploy through GitHub Actions on Linux. Build locally with `SWC_NATIVE_BINDING_CACHE` set only if the SWC cache check fails; a `SecurityFatalError` means upgrade Next.js, not retry.
- Every task leaves `pnpm lint`, `pnpm typecheck`, `pnpm test` and (where noted) `pnpm build` passing, and ends with a commit `feat(wedding): ...`.

## Bilingual amendment to the tasks (spec: "Bilingual amendment")

- Task 1 also installs and wires `next-intl` (`src/i18n/routing.ts`, `request.ts`, middleware locale handling, `messages/vi.json`, `messages/en.json`) and moves pages under `src/app/[locale]/`.
- Task 2 types: `LocalizedText = { vi: string; en: string }`; every text field in `SiteSettings`, `SiteSection`, item payloads, `NavLink`, `TemplateView.name`, categories becomes `LocalizedText`; add `pickLocale(text: LocalizedText, locale: 'vi' | 'en'): string` in `src/lib/i18n.ts`; queries take a `locale` argument and return resolved strings in the view models.
- Tasks 3-5, 11: routes live under `[locale]`; add `LangSwitch`; lead form messages come from `messages/*.json`; sitemap and metadata emit `hreflang` alternates.
- Tasks 7-8: admin editors render VI and EN inputs per localized field (admin UI itself stays in English).
- Task 10: manifest names and tags are `{vi, en}`; template documents carry a bilingual demo marker.

## Review Focus

1. **Default theme fails AA** (white on lilac/cyan buttons): `checkTheme(defaultTheme)` returns no issues; admin save with issues requires the acknowledge checkbox. (Task 3, Task 8)
2. **Hostile template HTML** (`<base>`, `<meta http-equiv="refresh">`, `<form action>`, a `</head>` missing, uppercase tags, 600 KB size): `sanitizeTemplateHtml` and `buildSrcdoc` neutralise them and the CSP is the first element in `srcdoc`. (Task 4)
3. **Lead input reality**: Vietnamese phone formats (`0901 234 567`, `+84 901234567`), a Zalo link, 5,000-character message, honeypot filled (silent success, no insert), consent unchecked (rejected), double submit. (Task 5)
4. **Empty or missing backend**: no Supabase env or empty tables render the fixture landing without crashing; hidden sections and sections with zero published items render nothing. (Task 2, Task 3)
5. **Locale gaps**: an `en` field left empty falls back to `vi`; an unknown locale path returns 404; `/` redirects to `/vi`. (Tasks 1, 2, 11)
6. **CSV export**: cells beginning `=`, `+`, `-`, `@`; commas, quotes, newlines; Vietnamese diacritics open correctly in Excel (UTF-8 BOM). (Task 6)

Also covered where owned: a template with only one orientation shows a clear fallback in the other frame (Task 4); duplicate template slug returns a readable error (Task 7).

---

### Task 1: Scaffold `wedding/` with tokens, fonts, logo and shell

**Files:**
- Create: `wedding/package.json`, `wedding/tsconfig.json`, `wedding/next.config.ts`, `wedding/eslint.config.mjs`, `wedding/open-next.config.ts`, `wedding/wrangler.jsonc`, `wedding/.gitignore`, `wedding/README.md`, `wedding/TECHNICAL_DECISIONS.md`
- Create: `wedding/src/app/layout.tsx`, `wedding/src/app/page.tsx` (placeholder), `wedding/src/app/globals.css`, `wedding/src/components/site/Logo.tsx`
- Create: `wedding/public/brand/hezb-wedding-logo-light.svg`, `-dark.svg`, `-mark.svg`, `wedding/public/favicon.svg`
- Create: `wedding/.env.production.local` (copied, git-ignored)
- Test: `wedding/tests/scaffold.test.mjs`

**Interfaces:**
- Produces: `Logo({ variant: 'light' | 'dark' | 'mark'; className?: string })` in `src/components/site/Logo.tsx`; CSS variables `--primary`, `--primary-deep`, `--accent`, `--ink`, `--muted`, `--bg`, `--surface`, `--ice`, `--mist`, `--blush`, `--radius` on `:root`; scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `deploy`.

- [ ] **Step 1: Write the failing contract test** `wedding/tests/scaffold.test.mjs`. Assertions: `package.json` pins `next` `16.4.6` and `zod` `4.6.7`; `wrangler.jsonc` has `"name": "wedding"` and a `ratelimits` entry whose `namespace_id` is not `"1001"`; `layout.tsx` calls `next/font` with `subsets` including `'vietnamese'` for every font and contains no `Georgia`; `globals.css` defines every CSS variable listed above with the Sky Veil values; the three logo SVGs exist and contain no `<c2pa` metadata; `.gitignore` ignores `.env*`.
- [ ] **Step 2: Run** `node --test wedding/tests/scaffold.test.mjs`. Expected: FAIL (files missing).
- [ ] **Step 3: Create the app.** Copy configuration patterns from the repository root (`package.json` scripts and versions, `tsconfig.json` with `allowImportingTsExtensions`, `next.config.ts`, `open-next.config.ts`, `eslint.config.mjs`). `wrangler.jsonc`: Worker `wedding`, `main` `.open-next/worker.js`, same `compatibility_date` and flags as the root file, `assets` binding `ASSETS`, `ratelimits` binding named `WEDDING_RATE_LIMITER` with `namespace_id` `"1002"`. Draw the three logo SVGs from the approved Soft Seal mockup (`.superpowers/brainstorm/811-1796452720/content/logo.html`, concept 3). `layout.tsx` sets `<html lang="vi">`, loads fonts, injects theme variables from `globals.css` defaults. Copy `.env.production.local` from the repository root without printing it. Record the QR-library and `node:test` decisions as entries in `TECHNICAL_DECISIONS.md` (library decided in Task 4).
- [ ] **Step 4: Install and run** `pnpm install` then `node --test tests/scaffold.test.mjs` from `wedding/`, plus `pnpm typecheck && pnpm lint && pnpm build`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat(wedding): scaffold app with Sky Veil tokens, Vietnamese fonts and Soft Seal logo`.

### Task 2: Database migration, types, validators, queries and fixtures

**Files:**
- Create: `supabase/migrations/0005_wedding.sql`
- Create: `wedding/src/types/wedding.ts`, `wedding/src/lib/validators/items.ts`, `wedding/src/lib/validators/template.ts`
- Create: `wedding/src/lib/supabase/public.ts`, `wedding/src/lib/supabase/server.ts`, `wedding/src/lib/supabase/browser.ts`
- Create: `wedding/src/lib/queries/site.ts`, `wedding/src/lib/queries/templates.ts`
- Create: `wedding/src/lib/fixtures/site.ts`, `wedding/src/lib/fixtures/templates.ts`
- Test: `wedding/tests/migration.test.mjs`, `wedding/tests/items.test.ts`

**Interfaces:**
- Produces (types in `wedding/src/types/wedding.ts`): `ThemeTokens { primary; primaryDeep; accent; ink; muted; bg; surface; ice; mist; blush; onPrimary; radius: number }`; `ItemKind = 'hero_point' | 'product' | 'step' | 'why' | 'rsvp_row' | 'testimonial' | 'faq' | 'plan'`; `SectionKind = 'hero' | 'products' | 'popular_templates' | 'steps' | 'why' | 'plans' | 'faq' | 'cta'`; `SiteSection { id; key; kind: SectionKind; enabled; sortOrder; eyebrow; title; subtitle; items: SiteItem[] }`; `SiteItem { id; kind: ItemKind; sortOrder; payload: ItemPayload }`; `NavLink { id; group: 'header' | 'footer_explore' | 'footer_support' | 'footer_occasions'; label; href; sortOrder }`; `SiteSettings { theme: ThemeTokens; heroImageUrl: string; zaloUrl: string; phone: string; showZalo: boolean; showPhone: boolean; heartsEnabled: boolean; envelopeEnabled: boolean; seoTitle; seoDescription; copyright }`; `TemplateView { id; slug; name; category: { slug; name } | null; colorLabel; tags: string[]; htmlPortrait: string | null; htmlLandscape: string | null; thumbnailUrl: string; likes: number; views: number; isFeatured: boolean }`.
- Produces (functions): `getSiteContent(): Promise<{ settings: SiteSettings; sections: SiteSection[]; nav: NavLink[] }>` in `queries/site.ts`; `listTemplates(filter?: { categorySlug?: string; colorLabel?: string }): Promise<TemplateView[]>`, `getTemplate(slug: string): Promise<TemplateView | null>`, `listCategories(): Promise<{ slug: string; name: string }[]>` in `queries/templates.ts`; `parseItemPayload(kind: ItemKind, raw: unknown): ItemPayload` (throws a `ZodError`) in `validators/items.ts`; `templateInputSchema` in `validators/template.ts`.
- Tables created by the migration: `wedding_settings`, `wedding_categories`, `wedding_templates`, `wedding_sections`, `wedding_items`, `wedding_nav_links`, `wedding_leads`, bucket `wedding-media`, functions `wedding_track_view(p_slug text) returns void` and `wedding_toggle_like(p_slug text, p_delta integer) returns void` (security definer, published templates only, `p_delta` limited to -1 or 1, granted to `anon, authenticated`).

- [ ] **Step 1: Write failing tests.** `migration.test.mjs` reads the SQL and asserts: all seven tables exist, `enable row level security` on each, `wedding_leads` has an anon insert policy and no anon select policy, public read policies contain `is_published = true` (or `enabled`/`published` equivalents), every admin policy uses `public.is_admin()`, the bucket is `wedding-media` with a 5 MB limit, both counter functions are `security definer` with `set search_path = public`, `wedding_templates` has a check that at least one of `html_portrait`/`html_landscape` is not null, and `html_*` columns have `length <= 512000`. `items.test.ts` (run with `node --experimental-strip-types --test`) asserts `parseItemPayload('plan', { name: 'Cơ bản', price: 'từ 299k', duration: '6 tháng', features: ['A'], highlighted: false, badge: '' })` passes, `parseItemPayload('faq', { question: '', answer: 'x' })` throws, and `parseItemPayload('product', { title: 'T', body: 'B', icon: 'not-an-icon', link: '/x' })` throws on an icon outside the fixed icon list.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Write the migration** per the spec data model and the tables listed in Interfaces. Define the fixed icon list once in `validators/items.ts` as `itemIcons`. Per-kind payload schemas: `hero_point { text }`, `product { title; body; icon; link; badge }`, `step { title; body; icon; tagLabel }`, `why { title; body; icon }`, `rsvp_row { guest; status: 'ok' | 'wait' | 'no'; note }`, `testimonial { name; quote; avatarUrl }`, `faq { question; answer }`, `plan { name; price; duration; features: string[]; highlighted: boolean; badge }`. Queries return fixtures when Supabase env is missing or the query errors; they filter `published`/`enabled` and drop sections with zero published items except `hero`, `popular_templates` and `cta`. Fixtures reproduce the approved preview copy in Vietnamese (original wording).
- [ ] **Step 4: Run tests, typecheck, lint.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): add wedding schema, typed queries and fixtures`.

### Task 3: Theme, section registry and landing page

**Files:**
- Create: `wedding/src/lib/theme.ts`, `wedding/src/lib/contrast.ts`
- Create: `wedding/src/components/site/SectionRenderer.tsx`, `Header.tsx`, `Footer.tsx`, `FloatingContact.tsx`, `HeartsLayer.tsx`, `EnvelopeDemo.tsx`, `DeviceFrames.tsx`
- Create: `wedding/src/components/site/sections/{Hero,Products,PopularTemplates,Steps,Why,Plans,Faq,Cta}.tsx`
- Modify: `wedding/src/app/page.tsx`, `wedding/src/app/layout.tsx`
- Test: `wedding/tests/contrast.test.ts`, `wedding/tests/landing.test.mjs`

**Interfaces:**
- Consumes: `getSiteContent`, `listTemplates`, types from Task 2.
- Produces: `defaultTheme: ThemeTokens` and `themeToCss(theme: ThemeTokens): string` (returns `:root{--primary:...}`) in `theme.ts`; `contrastRatio(foreground: string, background: string): number` and `checkTheme(theme: ThemeTokens): ContrastIssue[]` where `ContrastIssue { pair: 'text-bg' | 'text-surface' | 'onPrimary-primary' | 'link-bg'; ratio: number; required: 4.5 }` in `contrast.ts`; `SectionRenderer({ sections, templates }: { sections: SiteSection[]; templates: TemplateView[] })` choosing a component by `section.kind`; `DeviceFrames({ portrait?: string; landscape?: string; mode: 'portrait' | 'landscape' })` filled in Task 4 (stub renders the preview mock here).

- [ ] **Step 1: Write failing tests.** `contrast.test.ts`: `contrastRatio('#000000', '#ffffff')` equals 21; `checkTheme(defaultTheme)` returns `[]`; `checkTheme({ ...defaultTheme, onPrimary: '#ffffff', primary: '#8B7CF6' })` contains an `'onPrimary-primary'` issue. `landing.test.mjs` asserts: `page.tsx` calls `getSiteContent` and renders `SectionRenderer`; `SectionRenderer` handles every `SectionKind`; no component under `components/site` contains a Vietnamese marketing sentence literal longer than 40 characters (copy must come from data); `HeartsLayer` has `aria-hidden` and a `prefers-reduced-motion` guard.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Implement** the modules to match the approved preview: floating glass header with Soft Seal logo and "Nhận tư vấn" button, split hero (headline with highlighted italic phrase, two buttons, hero points, hearts layer, phone-over-laptop frames with envelope demo), products grid, popular templates rail with 9:16/16:9 switch, chips from categories, steps, why-us with RSVP mock rows, plans, FAQ with native `details`, gradient CTA with the lead form placeholder (wired in Task 5), footer from `NavLink` groups, `FloatingContact` honouring `showZalo`/`showPhone`. Layout injects `themeToCss(settings.theme)` in a `<style>`; `heartsEnabled` and `envelopeEnabled` gate the effects. Gradients use only stops that pass AA with their text colour.
- [ ] **Step 4: Run tests, then** `pnpm typecheck && pnpm lint && pnpm build`, then open `pnpm dev` and compare with the approved preview at 1280 px and 390 px widths (screenshots in the task notes). Expected: tests PASS, layout matches.
- [ ] **Step 5: Commit** `feat(wedding): data-driven landing page with theme and effects`.

### Task 4: Template gallery, detail page, sandboxed frames and QR

**Files:**
- Create: `wedding/src/lib/template-frame.ts`
- Create: `wedding/src/app/mau-thiep/page.tsx`, `wedding/src/app/mau-thiep/[slug]/page.tsx`
- Create: `wedding/src/components/site/TemplateFrame.tsx`, `TemplateGrid.tsx`, `QrPreview.tsx`, `FrameToggle.tsx`
- Modify: `wedding/src/components/site/DeviceFrames.tsx`, `wedding/TECHNICAL_DECISIONS.md`
- Test: `wedding/tests/template-frame.test.ts`, `wedding/tests/gallery.test.mjs`

**Interfaces:**
- Produces in `template-frame.ts`: `FRAMES = { portrait: { width: 360, height: 640 }, landscape: { width: 1280, height: 720 } } as const`; `MAX_TEMPLATE_BYTES = 512000`; `validateTemplateHtml(html: string): { ok: true } | { ok: false; message: string }`; `sanitizeTemplateHtml(html: string): string` (strips `<base>` and `<meta http-equiv="refresh">`, case-insensitive); `buildSrcdoc(html: string, storageHost: string): string` (injects the CSP meta as the first element of `<head>`, creating a head when absent); `scaleToFit(frameWidth: number, boxWidth: number): number` (never above 1). Components: `TemplateFrame({ html: string | null; mode: 'portrait' | 'landscape'; storageHost: string })`, `QrPreview({ url: string })`.
- Consumes: `getTemplate`, `listTemplates`, `listCategories`.

- [ ] **Step 1: Write failing tests.** `template-frame.test.ts`: `validateTemplateHtml('')` fails; a 600 KB string fails with a size message; `sanitizeTemplateHtml('<BASE href="//evil"><META HTTP-EQUIV="Refresh" content="0;url=//evil"><p>x</p>')` leaves only `<p>x</p>`; `buildSrcdoc('<p>x</p>', 'abc.supabase.co')` starts with a document whose first element inside `<head>` is `<meta http-equiv="Content-Security-Policy"` containing `default-src 'none'`, `connect-src 'none'`, `img-src data: blob: https://abc.supabase.co`, and still contains `<p>x</p>`; the same with an input that already has `<head><title>t</title></head>` keeps one CSP meta before the title; `scaleToFit(1280, 640)` equals `0.5` and `scaleToFit(360, 500)` equals `1`. `gallery.test.mjs`: the iframe element in `TemplateFrame.tsx` has `sandbox="allow-scripts"` exactly and `srcDoc`, never `allow-same-origin`; the detail page renders `FrameToggle` and `QrPreview` and a "Tư vấn mẫu này" link to `/lien-he?mau=<slug>`; `TemplateFrame` renders a fallback message when `html` is null.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Implement.** Pick a small client-side QR library, record the choice and licence in `TECHNICAL_DECISIONS.md`, and render the QR as inline SVG. The gallery filters by `?dip=` (category) and `?mau-sac=` (colour label) with server components; the rail on the landing page links to the detail pages. `FrameToggle` is keyboard-operable (`role="tablist"`). The phone frame draws device chrome around a 360×640 iframe scaled with a CSS transform and a measured container width.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint && pnpm build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): add template gallery, sandboxed device frames and QR preview`.

### Task 5: Lead capture

**Files:**
- Create: `wedding/src/lib/validators/lead.ts`, `wedding/src/lib/rate-limit.ts`, `wedding/src/lib/actions/lead.ts`
- Create: `wedding/src/components/site/LeadForm.tsx`, `wedding/src/app/lien-he/page.tsx`
- Modify: `wedding/src/components/site/sections/Cta.tsx`
- Test: `wedding/tests/lead.test.ts`, `wedding/tests/lead-action.test.mjs`

**Interfaces:**
- Produces: `leadSchema` (zod) and `LeadInput` in `validators/lead.ts` with fields `name: string (1-120)`, `contact: string` (Vietnamese phone in `0901 234 567` or `+84 901234567` form, or a `https://zalo.me/...` link), `weddingDate?: string`, `templateSlug?: string`, `message?: string (max 2000)`, `consent: true`, `website: string` (honeypot, must be empty), `utmSource?`, `utmMedium?`, `utmCampaign?`; `normalizeContact(contact: string): string` (digits and leading `+` only for phones); `checkRateLimit(scope: 'lead' | 'login' | 'view' | 'like'): Promise<boolean>` using `WEDDING_RATE_LIMITER` with key `<scope>:<ip>`; `submitLead(input: unknown): Promise<{ ok: true } | { ok: false; message: string }>`.

- [ ] **Step 1: Write failing tests.** `lead.test.ts`: `normalizeContact('0901 234 567')` equals `'0901234567'`; `+84 901234567` is accepted; `leadSchema` rejects `consent: false`, a 2,001-character message, and `contact: 'abc'`; accepts a `https://zalo.me/0901234567` link. `lead-action.test.mjs` (source contract): `submitLead` checks the honeypot first and returns `{ ok: true }` without inserting when `website` is not empty; calls `checkRateLimit('lead')` before any Supabase write; inserts through the anon public client and never calls `.select()` after the insert; stores UTM fields and the resolved template id.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Implement** the validators, action and form. The form reads `?mau=` to prefill the template select and captures UTM parameters from the URL into hidden fields; React Hook Form with `zodResolver`; accessible labels, inline errors, success state; Turnstile widget rendered only when `NEXT_PUBLIC_WEDDING_TURNSTILE_SITE_KEY` is set. Double submit disabled while pending. Privacy notice and a required consent checkbox per spec.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): add consultation lead form with rate limit and honeypot`.

### Task 6: Admin shell, login and leads inbox

**Files:**
- Create: `wedding/src/middleware.ts`, `wedding/src/lib/supabase/admin-guard.ts`, `wedding/src/lib/actions/auth.ts`, `wedding/src/lib/csv.ts`, `wedding/src/lib/actions/leads.ts`
- Create: `wedding/src/app/admin/layout.tsx`, `login/page.tsx`, `(protected)/layout.tsx`, `(protected)/page.tsx`, `(protected)/leads/page.tsx`
- Create: `wedding/src/components/admin/{Sidebar,LoginForm,LeadTable}.tsx`
- Test: `wedding/tests/csv.test.ts`, `wedding/tests/admin-guard.test.mjs`

**Interfaces:**
- Produces: `requireAdmin(): Promise<boolean>` (same behaviour as the main site's guard: Supabase `getUser()` plus `rpc('is_admin')`, development-only demo cookie); `loginAdmin(email: string, password: string): Promise<AuthResult>` (rate limited with scope `login`, reports non-admin accounts); `escapeCell(value: string): string` and `toCsv(rows: string[][]): string` (UTF-8 BOM prefix) in `csv.ts`; `updateLead(id: string, patch: { status: 'new' | 'contacted' | 'won' | 'lost'; note: string }): Promise<MutationResult>`, `deleteLead(id: string): Promise<MutationResult>`, `exportLeadsCsv(): Promise<{ ok: true; csv: string } | { ok: false; message: string }>` in `actions/leads.ts`. Middleware matcher `['/admin/:path*']` redirecting anonymous requests to `/admin/login`.

- [ ] **Step 1: Write failing tests.** `csv.test.ts`: `escapeCell('=SUM(A1)')` equals `"'=SUM(A1)"` (prefixed apostrophe) for `=`, `+`, `-`, `@`; `escapeCell('a,b')` is quoted; `escapeCell('say "hi"')` doubles quotes; a cell with a newline is quoted; `toCsv([['Tên','Nguyễn Văn Ấm']])` starts with `﻿` and keeps the diacritics. `admin-guard.test.mjs`: every exported function in `actions/leads.ts` begins with `requireAdmin()`; each mutation calls `revalidatePath`; `middleware.ts` matches `/admin/:path*` and exempts only `/admin/login`; `loginAdmin` calls `checkRateLimit('login')` first.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Implement** the guard, login (port from the main site's `src/lib/actions/auth.ts` including the `is_admin` message handling), the sidebar, dashboard counts (new leads, templates, published), and a leads table with search, status filter, status select, staff note, delete with named confirmation, and CSV download button.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint && pnpm build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): admin shell, login and leads inbox with CSV export`.

### Task 7: Admin templates and categories

**Files:**
- Create: `wedding/src/lib/actions/templates.ts`, `wedding/src/lib/actions/categories.ts`
- Create: `wedding/src/app/admin/(protected)/templates/{page,new/page,[id]/page}.tsx`, `categories/page.tsx`
- Create: `wedding/src/components/admin/{TemplateEditor,TemplateTable,CategoryManager,ImageUploader}.tsx`, `wedding/src/lib/image-optimization.ts`
- Test: `wedding/tests/template-actions.test.mjs`

**Interfaces:**
- Consumes: `templateInputSchema`, `validateTemplateHtml`, `sanitizeTemplateHtml`, `TemplateFrame`, `requireAdmin`.
- Produces: `saveTemplate(input: unknown, id?: string): Promise<MutationResult>` (returns a readable message on duplicate slug), `deleteTemplate(id: string)`, `toggleTemplate(id: string, field: 'is_published' | 'is_featured', value: boolean)`, `reorderTemplate(id: string, direction: 'up' | 'down')`; `saveCategory(input: unknown, id?: string)`, `deleteCategory(id: string)`, `reorderCategory(id, direction)`. `MutationResult = { ok: true } | { ok: false; message: string }`.

- [ ] **Step 1: Write the failing contract test.** Each exported action starts with `requireAdmin()`, validates with a shared zod schema, calls `sanitizeTemplateHtml` and `validateTemplateHtml` on both HTML fields, and revalidates `/`, `/mau-thiep` and `/mau-thiep/[slug]`; `saveTemplate` rejects when both HTML fields are empty; the editor renders two `TemplateFrame` previews (portrait and landscape) and a notice when one orientation is missing; the uploader targets bucket `wedding-media` and reuses the main site's optimisation limits (20 MB source, 5 MB stored).
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.** Port the optimiser and uploader from the main site (`src/lib/image-optimization.ts`, `src/components/admin/ImageUploader.tsx`) with the bucket type narrowed to `'wedding-media'`, including paste, drop and the `use-form-guard` style Ctrl+S and unsaved-changes warning. The editor has HTML textareas for both orientations with live frame previews, thumbnail upload, category and colour label selects, tags, publish/feature switches.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint && pnpm build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): admin templates and categories with live frame preview`.

### Task 8: Admin theme and content editors

**Files:**
- Create: `wedding/src/lib/actions/settings.ts`, `sections.ts`, `items.ts`, `nav.ts`
- Create: `wedding/src/app/admin/(protected)/{theme,content,plans,navigation}/page.tsx`
- Create: `wedding/src/components/admin/{ThemeEditor,SectionManager,ItemEditor,NavEditor}.tsx`
- Test: `wedding/tests/content-actions.test.mjs`, `wedding/tests/theme-presets.test.ts`

**Interfaces:**
- Produces: `themePresets: { id: string; name: string; theme: ThemeTokens }[]` in `lib/theme.ts` (first entry `sky-veil` equals `defaultTheme`); actions `saveTheme(input: unknown, acknowledgedContrast: boolean): Promise<MutationResult>` (rejects when `checkTheme` finds issues and `acknowledgedContrast` is false), `saveSettings`, `saveSection(input: unknown, id?: string)`, `reorderSection(id, direction)`, `saveItem(input: unknown, id?: string)` (payload validated with `parseItemPayload`), `deleteItem(id)`, `reorderItem(id, direction)`, `saveNavLink`, `deleteNavLink`, `reorderNavLink`.

- [ ] **Step 1: Write failing tests.** `theme-presets.test.ts`: every preset except those flagged `intentionalLowContrast` returns `[]` from `checkTheme`; the first preset deep-equals `defaultTheme`. `content-actions.test.mjs`: every exported action begins with `requireAdmin()`, validates, and revalidates `/`; `saveTheme` references `checkTheme` and the acknowledge flag; `ItemEditor` renders a form per `ItemKind` using `itemIcons`; `SectionManager` offers move up/down and an enabled toggle.
- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Implement.** Theme page: preset picker, colour inputs, live preview card, contrast warning list with the acknowledge checkbox. Content page: section list with enable switch, reorder, eyebrow/title/subtitle edit, and per-section item lists using `ItemEditor`; hero image, Zalo, phone, floating button and effect switches; footer/header links in `NavEditor`; plans page is the `plan` item list.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint && pnpm build`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): admin theme, section and content editors`.

### Task 9: View and like counters

**Files:**
- Create: `wedding/src/lib/counters.ts`, `wedding/src/lib/actions/counters.ts`
- Create: `wedding/src/components/site/CounterButtons.tsx`
- Modify: `wedding/src/app/mau-thiep/[slug]/page.tsx`, `wedding/src/components/site/TemplateGrid.tsx`
- Test: `wedding/tests/counters.test.ts`

**Interfaces:**
- Produces: `shouldCount(kind: 'view' | 'like', slug: string, storage: Pick<Storage, 'getItem' | 'setItem'>): boolean` (true once per device per slug; `like` toggles and returns the delta via `nextLikeDelta(slug, storage): -1 | 1`); `trackView(slug: string): Promise<void>` and `toggleLike(slug: string, delta: -1 | 1): Promise<void>` server actions calling `checkRateLimit('view' | 'like')` then the SQL functions; `formatCount(value: number): string` returning `'Mới'` below 10 and `'1,2k'` style above 999.

- [ ] **Step 1: Write failing tests** for `shouldCount` (second call for the same slug returns false), `nextLikeDelta` (alternates 1, -1), and `formatCount(3)` `'Mới'`, `formatCount(128)` `'128'`, `formatCount(1200)` `'1,2k'`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement** the helpers, server actions and `CounterButtons` (like button with `aria-pressed`, view counted on detail-page mount). The actions never throw to the page; failures are silent.
- [ ] **Step 4: Run tests and** `pnpm typecheck && pnpm lint`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(wedding): add low-trust template view and like counters`.

### Task 10: Ten demo templates and seed generator

**Files:**
- Create: `wedding/templates/<slug>.portrait.html` and `<slug>.landscape.html` for slugs `sky-veil`, `blush-pearl`, `golden-hour`, `sage-garden`, `midnight-stars`, `lilac-dream`, `rose-ribbon`, `ocean-breeze`, `vintage-letter`, `confetti-joy`
- Create: `wedding/templates/manifest.json`, `wedding/scripts/build-seed.mjs`, `supabase/seed_wedding.sql` (generated)
- Test: `wedding/tests/templates.test.mjs`

**Interfaces:**
- Produces: `manifest.json` entries `{ slug; name; category; colorLabel; tags; featured }`; `build-seed.mjs` writes `supabase/seed_wedding.sql` containing default settings, categories, sections, items, nav links and the ten templates (dollar-quoted HTML, idempotent `on conflict (slug) do update`).

- [ ] **Step 1: Write the failing test.** For all ten slugs and both orientations: the file exists, is at most 150 KB, contains `lang="vi"`, a `prefers-reduced-motion` rule, a Vietnamese-capable font stack (Cambria or Times New Roman for serif, Segoe UI for sans) and no `Georgia`, uses no external URL (`http://`, `https://`, `@import`, `fetch(`, `XMLHttpRequest`, `<link`), and contains the demo marker text `Mẫu thử` plus placeholder names; `manifest.json` lists exactly the ten slugs; the generated seed contains ten template inserts and passes `sanitizeTemplateHtml` unchanged.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Design and write the twenty documents** following the spec's list (one signature effect each: drifting hearts with envelope, falling petals, sparkle particles, floating leaves, twinkling stars and shooting star, soft bokeh, ribbon draw, wave line, wax stamp with typewriter reveal, confetti burst). Portrait documents target 360×640, landscape 1280×720; both stay under 60 fps on a mid-range phone (CSS transforms and opacity only, at most 60 animated elements); music off by default. Write the seed script and generate the SQL. Add a screenshot of each template in each frame to the task notes.
- [ ] **Step 4: Run tests.** Expected: PASS. Then run the seed generator and confirm the SQL file opens without syntax issues by loading it into a local Postgres if available, otherwise by the test's structural checks.
- [ ] **Step 5: Commit** `feat(wedding): add ten demo templates and seed generator`.

### Task 11: SEO, accessibility, CI, deploy and context

**Files:**
- Create: `wedding/src/app/sitemap.ts`, `wedding/src/app/robots.ts`, `wedding/src/lib/seo.ts`, `wedding/public/brand/hezb-wedding-social-card.jpg`
- Create: `wedding/tests/e2e/{public,admin}.spec.ts`, `wedding/playwright.config.ts`
- Create: `.github/workflows/wedding-ci.yml`, `.github/workflows/wedding-deploy.yml`
- Modify: `wedding/README.md`, `docs/DEPLOY.md`, `project/context.md`
- Test: `wedding/tests/seo.test.mjs`

**Interfaces:**
- Produces: `buildMetadata(args: { title: string; description: string; path: string; image?: string }): Metadata` in `seo.ts` using `NEXT_PUBLIC_SITE_URL` for canonical and Open Graph URLs; sitemap entries for `/`, `/mau-thiep`, each published template and `/lien-he`; admin routes `noindex`.

- [ ] **Step 1: Write failing tests.** `seo.test.mjs`: `buildMetadata` is used by every public page; `robots.ts` disallows `/admin`; the sitemap includes template detail pages; admin layout sets `robots: { index: false }`; the social card exists at 1200×630. Playwright: landing renders the hero and all enabled sections from fixtures; a template detail page toggles 9:16 and 16:9 and shows the QR; the lead form shows validation errors and a success state (fixture mode); `/admin` redirects anonymous users to `/admin/login`; a keyboard-only pass reaches the lead form and the frame toggle.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement** SEO helpers, sitemap, robots, social card, and both workflows (copy `.github/workflows/ci.yml` and `deploy.yml` from the main site, set `working-directory: wedding`, deploy manual-only, secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, variables for the public Supabase values). Add a "Wedding deploy" section to `docs/DEPLOY.md` stating: apply `0005_wedding.sql`, run `seed_wedding.sql`, create the admin (already exists), Windows symlink caveat, the rate-limit binding needs no dashboard step. Update `project/context.md` with a Phase 14 row, verified evidence, pending owner actions (migration, seed, secrets, real Zalo, phone, prices, hero photo) and the next gate.
- [ ] **Step 4: Run** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat(wedding): SEO, e2e tests, CI deploy workflow and project context`.

---

## Self-review notes

- Spec coverage: scaffold and brand (1), schema and data-driven content (2), landing and effects (3), gallery, frames, CSP and QR (4), leads and rate limit (5), admin auth and inbox with CSV (6), templates admin (7), theme and content admin including contrast acknowledgement (8), counters (9), ten templates and seeds (10), SEO, CI, deploy docs, context (11). The main-site link to Hezb Wedding (optional last step in the spec) is left out of this plan and can follow once the site is live.
- Type consistency checked: `ThemeTokens`, `ItemKind`, `SectionKind`, `TemplateView`, `MutationResult` and `checkRateLimit` scopes are defined once and reused by name.
- Known judgement for the owner: gradient CTAs use deep-lilac stops instead of the preview's lilac-to-cyan blend, because white text on the lighter stops fails AA.
