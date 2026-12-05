# Hezb Wedding

Online wedding invitation site for `wedding.hezb.workers.dev`. Separate Next.js app and Cloudflare Worker (`wedding`), sharing the Hezb Supabase project. See `docs/superpowers/specs/2026-12-05-hezb-wedding-design.md`.

```bash
pnpm install
pnpm dev     # http://localhost:3100
pnpm test
```

Copy the public Supabase values into `.env.production.local` (git-ignored); never commit secrets.
