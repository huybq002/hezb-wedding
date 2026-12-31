import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('every public page builds metadata through buildMetadata', () => {
  for (const file of ['src/app/[locale]/layout.tsx', 'src/app/[locale]/templates/page.tsx', 'src/app/[locale]/templates/[slug]/page.tsx', 'src/app/[locale]/contact/page.tsx']) {
    assert.ok(read(file).includes('buildMetadata('), `${file} uses buildMetadata`);
  }
});

test('buildMetadata sets canonical, language alternates and Open Graph from the site URL', async () => {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://wedding.example.test/';
  const { buildMetadata } = await import('../src/lib/seo.ts');
  const meta = buildMetadata({ title: 'T', description: 'D', path: '/vi/templates' });
  assert.equal(meta.alternates.canonical, 'https://wedding.example.test/vi/templates');
  assert.equal(meta.alternates.languages.en, 'https://wedding.example.test/en/templates');
  assert.equal(meta.openGraph.url, 'https://wedding.example.test/vi/templates');
  assert.ok(meta.openGraph.images[0].url.endsWith('/brand/hezb-wedding-social-card.jpg'));
  const custom = buildMetadata({ title: 'T', description: 'D', path: '/en', image: 'https://img.example.test/a.jpg' });
  assert.equal(custom.openGraph.images[0].url, 'https://img.example.test/a.jpg');
});

test('robots disallows admin and points at the sitemap', () => {
  const robots = read('src/app/robots.ts');
  assert.ok(robots.includes("'/admin'") && robots.includes('sitemap.xml'));
});

test('sitemap lists static pages and every published template detail page', () => {
  const sitemap = read('src/app/sitemap.ts');
  assert.ok(sitemap.includes('listTemplates') && sitemap.includes('/templates/') && sitemap.includes('/contact'));
});

test('admin layout is noindex', () => {
  assert.match(read('src/app/admin/layout.tsx'), /robots: [{] index: false/);
});

test('social card is a 1200x630 JPEG', () => {
  const path = new URL('../public/brand/hezb-wedding-social-card.jpg', import.meta.url);
  assert.ok(existsSync(path));
  const bytes = readFileSync(path);
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
  let offset = 2;
  while (offset < bytes.length) {
    assert.equal(bytes[offset], 0xff);
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      assert.equal(bytes.readUInt16BE(offset + 5), 630);
      assert.equal(bytes.readUInt16BE(offset + 7), 1200);
      return;
    }
    offset += 2 + length;
  }
  assert.fail('no frame header found');
});

test('production deploy follows successful CI on main and keeps manual dispatch', () => {
  const ci = read('.github/workflows/ci.yml');
  const deploy = read('.github/workflows/deploy.yml');
  assert.match(ci, /deploy:\s+needs: check\s+if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'/);
  assert.ok(ci.includes('uses: ./.github/workflows/deploy.yml'));
  assert.ok(deploy.includes('workflow_call') && deploy.includes('workflow_dispatch'));
  assert.ok(deploy.includes("if: github.ref == 'refs/heads/main'"));
  assert.equal(deploy.includes('pull_request'), false);
  assert.ok(deploy.includes('CLOUDFLARE_API_TOKEN') && deploy.includes('CLOUDFLARE_ACCOUNT_ID'));
});
