import { expect, test } from '@playwright/test';

test('landing renders the hero and every enabled section from fixtures', async ({ page }) => {
  await page.goto('/vi');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const id of ['products', 'templates', 'steps', 'why', 'plans', 'faq', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('promise');
});

test('template detail toggles 9:16 and 16:9 and shows the QR', async ({ page }) => {
  await page.goto('/vi/templates/sky-veil');
  const portrait = page.getByRole('tab', { name: '9:16' });
  const landscape = page.getByRole('tab', { name: '16:9' });
  await expect(portrait).toHaveAttribute('aria-selected', 'true');
  // Retry the click until React has hydrated the tabs (dev server compiles on first hit).
  await expect(async () => {
    await landscape.click();
    await expect(landscape).toHaveAttribute('aria-selected', 'true', { timeout: 1_000 });
  }).toPass();
  await expect(page.locator('iframe[sandbox="allow-scripts"]')).toBeVisible();
  await expect(page.locator('.qrbox svg')).toBeVisible();
});

test('lead form shows validation errors, then a success state', async ({ page }) => {
  await page.goto('/vi/contact');
  await expect(async () => {
    await page.getByRole('button', { name: 'Gửi yêu cầu tư vấn' }).click();
    await expect(page.getByText('Vui lòng nhập họ tên.')).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await page.getByLabel('Họ tên').fill('Minh Anh');
  await page.getByLabel('Số điện thoại hoặc link Zalo').fill('0901234567');
  await page.getByLabel('Tôi đồng ý để Hezb Wedding liên hệ tư vấn qua thông tin trên.').check();
  await page.getByRole('button', { name: 'Gửi yêu cầu tư vấn' }).click();
  await expect(page.getByText('Đã nhận thông tin của bạn')).toBeVisible();
});

test('keyboard-only pass reaches the lead form and the frame toggle', async ({ page }) => {
  async function tabTo(selector: string) {
    for (let step = 0; step < 80; step += 1) {
      await page.keyboard.press('Tab');
      if (await page.evaluate((query) => document.activeElement?.matches(query) ?? false, selector)) return;
    }
    throw new Error(`Never focused ${selector}`);
  }
  await page.goto('/vi/contact');
  await tabTo('#lead-name');
  await page.goto('/vi/templates/sky-veil');
  await tabTo('[role="tab"]');
});

test('robots and sitemap are served', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Disallow: /admin');
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('/vi/templates/sky-veil');
});

test('mobile template carousel has a Home link and operable controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/vi');
  const nav = page.getByRole('navigation', { name: 'Menu chính' });
  await nav.getByRole('button', { name: 'Menu chính' }).click();
  await expect(nav.getByRole('link', { name: 'Trang chủ' })).toHaveAttribute('href', '/vi');
  await page.keyboard.press('Escape');

  const rail = page.getByRole('list', { name: 'Mẫu thiệp nổi bật' });
  const previous = page.getByRole('button', { name: 'Mẫu trước' });
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(rail).toHaveCSS('scrollbar-width', 'none');
  await page.getByRole('button', { name: 'Mẫu tiếp theo' }).click();
  await expect(previous).toHaveAttribute('aria-disabled', 'false');
  await rail.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
});

test('wedding albums offer 15 photos and carry the chosen style into consultation', async ({ page }) => {
  await page.goto('/vi');
  const featured = page.locator('#templates');
  await expect(featured.getByRole('button', { name: 'Điện thoại · 9:16' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Album ảnh cưới', exact: true }).click();

  await expect(page).toHaveURL(/\/vi\/photo-albums$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Album ảnh cưới');
  const albums = page.locator('.ai-collection-item');
  await expect(albums).toHaveCount(14);
  await expect(albums.getByRole('button', { name: 'Xem đủ 15 ảnh' })).toHaveCount(14);
  const swiss = page.locator('#swiss-alpine');
  await expect(swiss.getByRole('heading')).toHaveText('Thụy Sĩ · Lời thề giữa Alps');
  await expect(swiss.getByRole('button', { name: 'Xem đủ 15 ảnh' })).toBeVisible();
  const first = albums.first();
  await first.getByRole('button', { name: 'Xem đủ 15 ảnh' }).click();
  const dialog = first.getByRole('dialog');
  await expect(dialog.getByRole('status')).toHaveText('Ảnh 1 / 15');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.getByRole('status')).toHaveText('Ảnh 15 / 15');
  await dialog.getByRole('button', { name: 'Ảnh tiếp theo' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Ảnh 1 / 15');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await first.getByRole('link', { name: 'Tư vấn phong cách này' }).click();
  await expect(page.locator('#lead-message')).toHaveValue(/Sài Gòn qua cuộn film/);
});
