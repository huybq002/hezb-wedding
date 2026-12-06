import { expect, test } from '@playwright/test';

test('anonymous visitors are redirected from every admin page to login', async ({ page }) => {
  for (const path of ['/admin', '/admin/leads', '/admin/templates', '/admin/theme', '/admin/content']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('admin pages are not indexable', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
