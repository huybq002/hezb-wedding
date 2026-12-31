import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {validateTemplateHtml,sanitizeTemplateHtml} from '../src/lib/template-frame.ts';
import {replaceTemplateCover,templateCover} from '../src/lib/template-cover.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const manifest=JSON.parse(read('templates/signature-manifest.json'));
test('signature collection contains 10 distinct art directions with local cover photos',()=>{
  assert.equal(manifest.length,10);
  assert.equal(new Set(manifest.map(x=>x.theme)).size,10);
  assert.equal(new Set(manifest.map(x=>x.photo)).size,10);
  const covers=new Set();
  for(const t of manifest) {
    assert.ok(existsSync(new URL('../public'+t.photo,import.meta.url)));
    for(const mode of ['portrait','landscape']) {
      const html=read('templates/'+t.slug+'.'+mode+'.html');
      assert.equal(validateTemplateHtml(html).ok,true);
      assert.equal(sanitizeTemplateHtml(html),html);
      assert.equal(templateCover(html),t.photo);
      assert.ok(html.includes('data-art-direction="'+t.theme+'"'));
      for(const word of ['data-go=','countdown','data-answer="yes"','wish-name','photo-zoom','prefers-reduced-motion','Bản mẫu','max-width:330px','min-width:700px']) assert.ok(html.includes(word),word);
      assert.ok(!html.includes('fetch(')&&!html.includes('<audio'));
      const imgCount=(html.match(/data-template-cover src=/g)||[]).length;
      assert.ok(imgCount>=2);
      const swapped=replaceTemplateCover(html,'https://example.test/photo.webp');
      assert.equal((swapped.match(/data-template-cover src="https:\/\/example.test\/photo.webp"/g)||[]).length,imgCount);
      if(mode==='portrait')covers.add(html.match(/<section class="cover ([^"]+)"/)?.[1]);
    }
  }
  assert.equal(covers.size,10);
});
test('full-page preview preserves sandbox and gallery has a link',()=>{
  const preview=read('src/app/preview/[slug]/page.tsx');
  assert.match(read('src/components/site/InvitationFullFrame.tsx'),/sandbox="allow-scripts"/);
  assert.match(preview,/buildSrcdoc/);
  assert.match(read('src/app/[locale]/templates/[slug]/page.tsx'),/Xem toàn màn hình/);
});
