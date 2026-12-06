import { defineConfig, devices } from '@playwright/test';

// Runs against `next dev` with empty Supabase variables so the app serves its built-in fixtures.
// Locally on Windows set CHROME_PATH to chrome.exe; CI uses the Chrome on ubuntu-latest.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL: 'http://localhost:3100', trace: 'on-first-retry', launchOptions: { executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' } },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3100/vi',
    reuseExistingServer: true,
    timeout: 180_000,
    env: { NEXT_PUBLIC_SUPABASE_URL: '', NEXT_PUBLIC_SUPABASE_ANON_KEY: '', NEXT_PUBLIC_WEDDING_TURNSTILE_SITE_KEY: '', WEDDING_TURNSTILE_SECRET_KEY: '' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
