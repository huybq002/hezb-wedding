# Hezb Wedding

Online wedding invitation site for `wedding.hezb.workers.dev`. Separate Next.js app and Cloudflare Worker (`wedding`), sharing the Hezb Supabase project. See `docs/design.md`.

```bash
pnpm install
pnpm dev     # http://localhost:3100
pnpm test
```

Copy the public Supabase values into `.env.production.local` (git-ignored); never commit secrets.

## Scripts

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (node contract tests), `pnpm build`
- `pnpm test:e2e` runs Playwright against `next dev` with empty Supabase variables (fixture mode). On Windows set `CHROME_PATH` to your `chrome.exe`.
- `node scripts/build-templates.mjs` regenerates `templates/*.html`; `node --experimental-strip-types scripts/build-seed.mjs` writes `supabase/seed_wedding.sql`.

Deployment steps are in `docs/DEPLOY.md`.


Schema migrations live in the main Hezb repository (shared Supabase project).
