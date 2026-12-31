# Deploy Hezb Wedding

Hezb Wedding is a separate Worker named `wedding` (`https://wedding.hezb.workers.dev`) that shares this Supabase project.

0. On a Supabase project that does not have the main Hezb schema, run `supabase/0000_wedding_prelude.sql` first (creates `admins`, `is_admin()`, `set_updated_at()`; harmless if they exist). Then add your admin: `insert into public.admins (id) select id from auth.users where email = 'YOUR_EMAIL';`
1. Apply `supabase/migrations/0005_wedding.sql` from the main Hezb repository (`supabase/0005_wedding.reference.sql` here is a read-only copy for tests) (Supabase SQL editor or `supabase db push`). Never edit it after it is applied.
2. Run `supabase/seed_wedding.sql` once. It is idempotent: templates are upserted by slug; settings, sections, items and menu links are only created when missing, so admin edits survive a rerun. Regenerate it with `node scripts/build-templates.mjs` then `node --experimental-strip-types scripts/build-seed.mjs`.
3. The admin user already exists (same `public.admins` table); sign in at `/admin/login` on the wedding site. In Supabase Auth add `https://wedding.hezb.workers.dev/**` to the redirect URLs.
4. Reuse the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` and the variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. A push to `main` deploys after CI passes. To redeploy the current `main` commit manually, open **Actions > Deploy > Run workflow** and select `main`.
5. Windows cannot run `opennextjs-cloudflare build` (symlink `EPERM`); deploy from GitHub Actions on Linux.
6. The rate limiter (`WEDDING_RATE_LIMITER`, 5 per minute per IP) is declared in `wrangler.jsonc` and needs no dashboard step.
7. Optional Turnstile: set `NEXT_PUBLIC_WEDDING_TURNSTILE_SITE_KEY` (variable) and `WEDDING_TURNSTILE_SECRET_KEY` (Worker secret).

`.github/workflows/ci.yml` runs lint, typecheck, tests, build and Playwright. `deploy.yml` builds and publishes the tested `main` commit to Cloudflare and checks the production homepage. Production deploys run one at a time, and a run with an older commit skips publishing if `main` has advanced.

