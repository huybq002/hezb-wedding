# Hezb Wedding technical decisions

- **Tests:** pure TypeScript modules are tested with `node:test` and `node --experimental-strip-types`, so relative imports carry `.ts` extensions (`allowImportingTsExtensions`). Contract tests read source files as `.mjs`. Browser flows use Playwright (already in the Hezb stack). No new test dependency.
- **Locales:** `vi` (default) and `en` with `next-intl`; editable content is stored as jsonb `{vi, en}` with field-level fallback to `vi`.
- **Fonts:** `next/font/google` with the `vietnamese` subset (Playfair Display headlines, Inter body). Fallbacks cover Vietnamese.
- **QR code library:** `qrcode-generator` 1.4.4 (MIT licence, zero dependencies, ~20 KB). Rendered server-side as inline SVG paths, so no image host or network call. A hand-written encoder was rejected as too large to maintain.
- **Routes:** public pages live under `/[locale]/` (`templates`, `templates/[slug]`); gallery filters are `?category=` and `?color=`.
