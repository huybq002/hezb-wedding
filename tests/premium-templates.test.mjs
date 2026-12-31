import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { buildSrcdoc, validateTemplateHtml } from '../src/lib/template-frame.ts';
import { templateCover, replaceTemplateCover } from '../src/lib/template-cover.ts';

const manifest = JSON.parse(readFileSync(new URL('../templates/premium-manifest.json', import.meta.url), 'utf8'));
test('six distinct premium designs have separate generated photos and two responsive documents', () => {
  assert.equal(manifest.length, 6);
  assert.equal(new Set(manifest.map(x=>x.photo)).size, 6);
  for (const item of manifest) {
    assert.ok(existsSync(new URL('../public'+item.photo, import.meta.url)));
    for (const mode of ['portrait','landscape']) {
      const html=readFileSync(new URL('../templates/'+item.slug+'.'+mode+'.html', import.meta.url),'utf8');
      assert.equal(validateTemplateHtml(html).ok, true);
      assert.equal(templateCover(html), item.photo);
      assert.ok(html.includes('min-width:700px') && html.includes('max-width:330px'));
      assert.ok(html.includes('prefers-reduced-motion') && html.includes('Bản mẫu'));
      assert.ok(html.includes('data-answer="yes"') && html.includes('data-answer="no"'));
      const replaced=replaceTemplateCover(html,'https://example.test/public/cover.webp');
      assert.equal(templateCover(replaced),'https://example.test/public/cover.webp');
      assert.equal(replaceTemplateCover(html,'javascript:alert(1)'),html);
    }
  }
});
test('premium migration preserves existing templates',()=>{
  const sql=readFileSync(new URL('../supabase/0007_premium_templates.sql',import.meta.url),'utf8');
  assert.equal((sql.match(/on conflict \(slug\) do nothing/g)||[]).length,6);
});
test('frame policy permits only the template image directory on the site origin',()=>{
  const html=buildSrcdoc('<p>x</p>','store.supabase.co','https://wedding.example/path');
  assert.match(html,/img-src data: blob: https:\/\/store.supabase.co https:\/\/wedding.example\/images\/templates\//);
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/form-action 'none'/);
  assert.doesNotMatch(buildSrcdoc('<p>x</p>','store.supabase.co','javascript:bad'),/javascript:bad/);
});
