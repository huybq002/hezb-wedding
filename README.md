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


### Signature wedding templates
- Ten distinct invitation layouts use four seasonal AI illustration albums (15 WebP photos per season).
- In Admin → Mẫu thiệp, select a seasonal album or upload the customer's album, adjust the cover focus, edit the sample wedding details and upload verified payment QR images.
- QR images are stored as provided; no default bank account or actual payment destination is included. Confirm the recipient before transferring.
- Full-page invitation guestbook uses the moderated database in `supabase/0010_wedding_guestbook.sql`. Run that migration in Supabase SQL Editor; until then public submissions are disabled. Admin → Lời chúc approves, hides or deletes submissions.
- The current guestbook is scoped to each public catalogue template; customer-specific invitations need a separate instance/ownership model before real customer use.
