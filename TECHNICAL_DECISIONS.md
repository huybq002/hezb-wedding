# Hezb Wedding technical decisions

- **Tests:** pure TypeScript modules are tested with `node:test` and `node --experimental-strip-types`, so relative imports carry `.ts` extensions (`allowImportingTsExtensions`). Contract tests read source files as `.mjs`. Browser flows use Playwright (already in the Hezb stack). No new test dependency.
- **Locales:** `vi` (default) and `en` with `next-intl`; editable content is stored as jsonb `{vi, en}` with field-level fallback to `vi`.
- **Fonts:** `next/font/google` with the `vietnamese` subset (Playfair Display headlines, Inter body). Fallbacks cover Vietnamese.
- **QR code library:** decided in Task 4.
