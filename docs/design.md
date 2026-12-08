# Hezb Wedding — design

Status: draft for approval. Date: 2026-12-05.

## Intent and why

Hezb wants a second public site, `wedding.hezb.workers.dev`, that sells online wedding invitations ("thiệp cưới online") under the Hezb brand. Couples browse demo templates, see them in a phone frame (9:16) and a laptop frame (16:9), and ask for advice. Hezb staff then contact them. The site must look bright, pure and romantic, and must feel at least as polished as the reference site remember.vn.

The reference was reviewed directly. Its structure is the model: a floating glass navigation bar, a full-bleed hero fading to white with a large serif headline and one italic highlighted phrase, two pill buttons and three short reassurance points; a product-card section; a horizontally scrolling strip of popular templates with view and like counts; occasion chips; a three-step explainer; value propositions with an RSVP mock; a guestbook feature; FAQ; a closing call to action; a multi-column footer; and a floating help bubble.

Hezb Wedding differs on purpose:

- It is a consulting service, not a self-service tool. Every call to action leads to a consultation request that lands in the admin inbox.
- Its colour system is "Sky Veil" and its logo is "Soft Seal" (both chosen by the owner, see below).
- All colours, texts, templates and section visibility are editable in an admin area.
- Templates are HTML supplied by staff, shown in two device frames.

## Goals

1. A fast, accessible, bilingual-ready (Vietnamese first) landing site with the section order above, an effects layer (floating hearts, envelope open, sparkles) and a template gallery.
2. Template preview: every template can be viewed in a 9:16 phone frame and a 16:9 laptop frame, switchable, on the card strip and on a detail page, plus a QR code to open the preview on a phone.
3. Consultation requests stored in Supabase and managed in admin (status, staff note, CSV export, source tracking).
4. Admin control of: theme colours, hero content and image, product cards, steps, FAQ, pricing plans, contact links (Zalo, phone), section on/off switches, occasion categories and templates.
5. Ten original demo templates designed in this project, varied in colour and effects.
6. Original Vietnamese marketing copy, written for search and conversion.

## Non-goals

- No self-service invitation editor, no guest RSVP system, no guestbook backend, no QR gift/payment handling, no online payment or checkout. These appear on the site as advertised capabilities of the service that staff deliver, not as built product features.
- No changes to the main Hezb site beyond a link to Hezb Wedding in its navigation or footer (optional, last step).

## Anti-goals

- Copying remember.vn text, photos, icons, logo or exact styling. Structure only.
- A template HTML file being able to read the admin session, cookies or Supabase keys.
- Colours chosen in admin that make text unreadable, shipped without warning.

## Decisions already made by the owner

- Colour mood: **Sky Veil**. Pure white, ice blue `#DCEBFF`, soft lilac `#8B7CF6`, cyan `#22D3EE`, deep ink `#23264A`, with a small blush pink accent `#F9A8C9` for hearts. Shared hue family with Hezb indigo/cyan.
- Logo: **Soft Seal**. The existing Hezb hexagon mark lightened to a white face with a lilac-to-cyan gradient edge, the H in lilac with the cyan diagonal, a small pink heart at the top right, wordmark "Hezb" with "wedding" in an italic serif beneath.
- Layout follows remember.vn's structure (see Intent).
- Project is separate from the main site but shares the same technology accounts and keys (Supabase, Cloudflare).
- Consultation only; templates are HTML; two frame types, 9:16 and 16:9.
- Features accepted: envelope-open intro, floating Zalo/phone button, short lead form with prefilled template, price tiers, QR-to-phone preview, SEO and share previews, template likes/views, blog (later), lead status and notes, CSV export. Everything adjustable in admin.

## Approaches considered

1. **Separate Next.js app in a `wedding/` folder of this repository, own `package.json`, own Cloudflare Worker `wedding`, same Supabase project and keys.** Independent deploys and dependencies, one repository, one set of migrations history. Chosen.
2. A second git repository. Cleaner isolation but splits migrations of one shared database across repositories and doubles CI setup. Rejected.
3. One Next.js app serving both sites by hostname. Least code, but the owner asked for a separate Worker and project; one broken release would take down both sites. Rejected.

Template storage: HTML text in database columns, rendered in a sandboxed `iframe` using `srcdoc`, versus uploading HTML files to a storage bucket and serving them from another origin. Chosen: database text with `sandbox="allow-scripts"` and no `allow-same-origin`, because it needs no extra origin, keeps preview instant, and isolates the document from the site.

## Architecture

- Stack as in `AGENTS.md`: Next.js App Router with TypeScript strict, `pnpm`, Tailwind CSS plus shadcn/ui and lucide-react, `@supabase/supabase-js` and `@supabase/ssr`, `react-hook-form` with `zod`, OpenNext for Cloudflare. Use the same Next.js and zod versions as the main site (currently 16.4.6 and 4.6.7). No new paid service or dependency outside this list without a recorded decision; a QR code generator is needed and will be a small client-side library recorded as a technical decision.
- Location: `wedding/` with its own `package.json`, lockfile, `wrangler.jsonc` (name `wedding`, `workers_dev: true`, same rate-limit binding style), `open-next.config.ts`, tests, and a README.
- Environment: same keys as the main site, copied into `wedding/.env.production.local` (git-ignored) from the owner's file. No service-role key in the browser or the repository.
- Database: one new migration `supabase/migrations/0005_wedding.sql` in the shared migrations folder. Tables:
  - `wedding_settings` (single row): theme tokens, hero text and image, section switches, contact links, SEO fields.
  - `wedding_categories` (occasions): slug, name, sort order, published.
  - `wedding_templates`: slug, name, category, tags, colour label, `html_portrait`, `html_landscape` (both optional, at least one required), thumbnail URL, like and view counters, published, featured, sort order.
  - `wedding_products` (the "not just a card" cards), `wedding_steps`, `wedding_faqs`, `wedding_plans` (name, price text, duration, feature list).
  - `wedding_leads`: name, phone or Zalo, wedding date, template id (nullable), message, source and UTM fields, status (`new`, `contacted`, `won`, `lost`), staff note, created time.
  - Storage bucket `wedding-media` (public read, admin write, 5 MB, approved image types).
  - RLS: public read of published rows only; anonymous insert on `wedding_leads` without select; admin all through the existing `is_admin()`; admins reuse the existing `public.admins` table and Supabase Auth.
- Public pages (Vietnamese): `/` landing; `/mau-thiep` gallery with occasion chips and colour filter; `/mau-thiep/[slug]` preview with 9:16 and 16:9 switch, QR, and "Tư vấn mẫu này"; `/goi-dich-vu`; `/lien-he`. A `/cam-nang` blog is deferred.
- Admin pages under `/admin` (noindex, middleware plus `requireAdmin()` on every mutation, login rate limited, mutations validated with zod and followed by `revalidatePath`): dashboard, leads inbox, templates, categories, theme and content, plans and FAQ.
- Theme: colour tokens stored as hex in `wedding_settings`, injected as CSS variables on the server. Admin editor offers presets (Sky Veil default), live preview, and a contrast warning when text colours fall below WCAG AA.
- Template frames: phone frame renders the portrait document at 360×640 CSS pixels scaled to fit; laptop frame renders the landscape document at 1280×720 scaled to fit. If only one HTML exists, it is used in both frames and the missing frame shows a note in admin. Limit: 500 KB per HTML document, scripts allowed only inside the sandbox, no network permission beyond what the iframe allows by default; admin preview uses the same sandbox.
- Lead form: name, phone or Zalo, wedding date (optional), template (prefilled), message (optional). Honeypot, Cloudflare rate limit (5 per minute per IP), optional Turnstile, UTM capture, no `.select()` after insert. A confirmation message appears on success. Email notification stays off, matching the main site.
- Effects: floating hearts (CSS/canvas), envelope open on first load of the hero demo, sparkles on hover. All respect `prefers-reduced-motion`; hearts are decorative (`aria-hidden`).
- Accessibility and SEO: semantic headings, labelled form fields, visible focus, keyboard-operable frames and carousel, AA contrast for default tokens, Open Graph/Zalo share image, `sitemap.xml`, `robots.txt`, structured data for the organisation.

## Demo templates (10, original)

Each ships both a 9:16 and a 16:9 document, uses only inline CSS and a small script, no external requests, music optional and off by default.

1. **Sky Veil** — white and ice blue, drifting hearts, envelope open.
2. **Blush Pearl** — pearl white and blush, falling petals.
3. **Golden Hour** — champagne gold on ivory, sparkle particles.
4. **Sage Garden** — sage green and peach, floating leaves.
5. **Midnight Stars** — deep navy with twinkling stars and shooting star.
6. **Lilac Dream** — lilac gradients, soft bokeh circles.
7. **Rose Ribbon** — rose red and cream, animated ribbon draw.
8. **Ocean Breeze** — aqua and sand, gentle wave line.
9. **Vintage Letter** — kraft paper and sealing wax stamp, typewriter reveal.
10. **Confetti Joy** — multicolour confetti burst, playful type.

All use placeholder couple names, dates and venues clearly marked as demo.

## Delivery order

1. Scaffold `wedding/` with tokens, fonts, Soft Seal logo assets, layout shell.
2. Migration `0005`, typed queries, seed data (settings, categories, products, steps, FAQ, plans, 10 templates), tests.
3. Landing page sections and effects.
4. Gallery, template detail, frames, QR.
5. Lead form, rate limit, leads admin with status, note and CSV.
6. Admin templates, categories, theme, content, plans and FAQ.
7. SEO, accessibility pass, tests, CI workflow, deploy (needs the owner's Cloudflare secrets and the migration applied to Supabase).

Each step leaves lint, typecheck, build and tests passing, and `project/context.md` updated.

## Resolved details (builder check, marked as calls made by the designer)

1. **Who writes the demo templates:** this project authors all ten (twenty documents, one portrait and one landscape each). Staff can add more later through admin. Quality bar: each demo has one signature effect, runs at 60 fps on a mid-range phone, is under 150 KB, and uses no external requests. This is the largest work item and is delivery step 7.
2. **Template script safety (call):** the sandbox allows scripts only, never same-origin, top navigation, forms or popups. The server injects a Content-Security-Policy meta tag at the top of every `srcdoc` that blocks all network access except `data:` and `blob:` images, fonts and media, and `https:` images served from the project's own Supabase Storage host. Inline script and style are allowed. A compromised admin account can therefore alter template content, but the template cannot read the session, cookies or keys, and cannot send data out.
3. **Admin boundary (call):** the wedding site has its own `/admin/login` using the same Supabase Auth project. Sessions are per host, so signing in on the main site does not sign in here. Anyone in `public.admins` is an administrator of both sites; no role column and no change to the applied `admins` table. A role model is a later change if the staff differ.
4. **Migrations and seeds (call):** `0005_wedding.sql` follows `0004_blog.sql`, the latest in the repository. There is no database access during build, so the site uses typed local fixtures as a fallback (the same pattern as the main site) and tests run without Supabase. The template HTML lives as files in `wedding/templates/*.html`; a script generates `supabase/seed_wedding.sql` for the owner to run in the SQL editor. Migrations stay free of large HTML.
5. **Rate limit and Turnstile (call):** `wedding/wrangler.jsonc` declares its own `ratelimits` binding with its own `namespace_id`, 5 requests per 60 seconds, applied to the lead form, login and counters. No Cloudflare dashboard step is needed. Turnstile is built behind an environment flag and stays off until the owner supplies the keys.
6. **Views and likes (call):** kept, as accepted. They are incremented by two security-definer functions that only touch published templates, deduplicated per device with local storage and rate limited per IP through the Worker binding. The counters are intentionally low-trust; they never gate anything. Counts below ten are shown as a badge ("Mới") instead of a number.
7. **Lead data (call):** the form has a short privacy notice and a required consent checkbox. Staff can delete a lead in admin (hard delete, no automatic retention). CSV export escapes cells that start with `=`, `+`, `-` or `@`.
8. **Base URL:** `NEXT_PUBLIC_SITE_URL` drives canonical URLs, sitemap and share metadata, so a custom domain later is a configuration change. The account subdomain `hezb` is confirmed by the existing site at `contact.hezb.workers.dev`.
9. **Admin contrast (call):** saving is allowed, with a visible warning that must be acknowledged by a checkbox. Checked pairs: text on background, text on card surface, button text on primary, and link colour on background, each against WCAG AA (4.5:1 for body text).
10. **Assets (call):** the Soft Seal logo is redrawn as SVG from the approved mockup (light and dark variants, favicon, share image). The serif headline font is chosen from a free family with a Vietnamese subset (for example Playfair Display or Be Vietnam Pro Serif alternatives). The blog route is not reserved in navigation or sitemap in this release.

## Everything editable in admin (owner requirement, after reviewing the preview)

The approved visual preview is the reference for look and structure. Nothing marketing-related is hard-coded in components; every visible block comes from Supabase and is editable in admin without a deploy:

- **Sections:** `wedding_sections` rows define the landing page order, an on/off switch, eyebrow, title, subtitle and an optional background style per section. Admin can reorder, hide or retitle any section (hero, products, popular templates, steps, why-us, plans, FAQ, closing call to action).
- **Items inside sections** (each with text, icon from a fixed icon set, link, image where relevant, sort order, published flag): hero reassurance points, product cards ("Không chỉ là thiệp cưới"), steps, why-us points, RSVP mock rows, testimonials, FAQ entries, pricing plans (name, price text, duration, feature list, highlighted flag, badge text), occasion chips (categories).
- **Navigation and footer:** menu items, footer columns and links, social links, copyright line.
- **Floating buttons and contact:** Zalo link, phone number, which floating buttons show.
- **Theme:** all colour tokens, corner roundness and an on/off switch for the heart effect and envelope intro.
- **Templates:** full create, edit, reorder, feature, publish and delete, with live preview in both frames.
- **Media:** uploads to the `wedding-media` Supabase Storage bucket.

Data model change: in addition to the tables above, add `wedding_sections`, `wedding_items` (generic items keyed by section and kind, with a validated JSON payload per kind), `wedding_nav_links`, and `wedding_testimonials`. Every table follows the same rules: public read of published rows, admin write through `is_admin()`, zod validation of each mutation, and `revalidatePath` for the public pages after saving.

## Technology (owner confirmed)

Supabase for Postgres, Auth, Storage and RLS; Cloudflare Workers through OpenNext for hosting, plus the Workers rate-limit binding. No other provider or paid service.

## Typography rule (found in the preview)

Georgia and similar fallbacks lack precomposed Vietnamese glyphs, so stacked marks such as "ấ" render detached. Production headlines and body text must load fonts through `next/font` with the `vietnamese` subset (candidates: Playfair Display or Lora for headlines, Inter for body), and every fallback stack must name fonts that cover Vietnamese (Cambria, Times New Roman, Segoe UI). A test must render a pangram of all Vietnamese tone marks in both fonts. Template documents must use the same rule.

## Bilingual amendment (owner decision, supersedes the Vietnamese-only call)

The first release ships Vietnamese (`vi`, default) and English (`en`). Public URLs carry the locale (`/vi/...`, `/en/...`) as on the main site, handled by `next-intl`. Interface strings (buttons, form labels, validation messages) live in `wedding/messages/{vi,en}.json`. Marketing and catalogue content stays in Supabase: every editable text field is stored as a jsonb object `{ "vi": "...", "en": "..." }`, English falls back field by field to Vietnamese, and admin editors show a VI and an EN input for each field. Demo template HTML is one document set (not per locale) and carries a bilingual demo marker. The language switch, `hreflang` alternates and a per-locale sitemap are part of SEO. The typography rule applies to both locales.

## Left to the builder

Exact fonts (a serif headline face plus Inter body, both available without a paid service), icon set choice within lucide-react, the QR library, copywriting details for Vietnamese marketing text (original, searchable, reviewed by the owner), animation timing, and file layout inside `wedding/`.

## Risks and needs from the owner

- The `wedding` Worker and the migration must be created and applied by the owner or with the owner's authenticated tools; deployment from Windows fails on symlinks, so CI on Linux is the planned path.
- Stock photos are not bundled; the hero uses a gradient and device mockups until the owner uploads a couple photo in admin.
- Prices, contact Zalo number and phone are placeholders until the owner supplies them.
