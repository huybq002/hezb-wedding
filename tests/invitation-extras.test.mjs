import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enrichSignatureInvitation,signatureDirection} from '../src/lib/invitation-extras.ts';
import {readInvitationOptions,writeInvitationOptions} from '../src/lib/invitation-options.ts';
import {validateWish} from '../src/lib/wishes.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const manifest=JSON.parse(read('templates/signature-manifest.json'));
test('each signature theme has album, families, two events, guestbook and non-payment demo QR',()=>{
 for(const t of manifest){
  const source=read('templates/'+t.slug+'.portrait.html');
  const out=enrichSignatureInvitation(source);
  assert.equal(signatureDirection(out),t.theme);
  assert.match(out,/class="inv-extra inv-album-[a-z]+" id="inv-album"/);
  assert.equal((out.match(/class="inv-shot"/g)||[]).length,15);
  for(const id of ['inv-story','inv-album','inv-venue','inv-gifts','inv-guestbook'])assert.ok(out.includes('id="'+id+'"'));
  assert.match(out,/Chưa cấu hình/);assert.doesNotMatch(out,/Gửi lời chúc thử/);
  assert.equal(enrichSignatureInvitation(out),out);
 }
});
test('album and QR options round-trip safely and can change cover alignment',()=>{
 const html=read('templates/garden-vows.portrait.html');
 const options={...readInvitationOptions(html),coverX:72,season:'winter',brideQr:'https://abc.supabase.co/storage/v1/object/public/wedding-media/qr.png',brideAccount:'Ngân hàng <test>',useAlbumCover:true};
 const result=writeInvitationOptions(html,options);
 assert.deepEqual(readInvitationOptions(result),options);
 const enriched=enrichSignatureInvitation(result);
 assert.ok(enriched.includes('/seasons/winter/01.webp'));assert.ok(enriched.includes('72%'));
 assert.ok(enriched.includes('Ngân hàng &lt;test&gt;'));assert.ok(enriched.includes('qr.png'));
 const bad=writeInvitationOptions(html,{...options,brideQr:'javascript:alert(1)'});
 assert.equal(readInvitationOptions(bad).brideQr,'');
});
test('guest wishes reject spam and private contact details',()=>{
 assert.deepEqual(validateWish(' An ',' Chúc hai bạn hạnh phúc! '),{name:'An',message:'Chúc hai bạn hạnh phúc!'});
 for(const msg of ['https://spam.test','090 123 4567','x@test.com','<script>alert(1)</script>','aaaaaaaaaaaaaaaa'])assert.equal(validateWish('An',msg),null);
});

test('custom wedding names, address, schedule and countdown match personal details',()=>{
 const src=read('templates/ivory-editorial.portrait.html'),opts=readInvitationOptions(src);
 const profile={...opts.profile,bride:'Hà My',groom:'Đức Nam',ceremonyDate:'2028-10-14',ceremonyTime:'18:00',venue:'Sảnh Hoa Hồng',address:'123 Đường Mẫu',thanks:'Cảm ơn vì đã đến'};
 const doc=enrichSignatureInvitation(writeInvitationOptions(src,{...opts,profile}));
 assert.ok(doc.includes('Hà My <span>&amp;</span> Đức Nam'));
 assert.ok(doc.includes('2028-10-14T18:00:00+07:00'));assert.ok(doc.includes('14/10/2028'));
 assert.ok(doc.includes('17:30'));assert.ok(doc.includes('Sảnh Hoa Hồng'));assert.ok(doc.includes('123 Đường Mẫu'));
 for(const match of doc.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(match[1]));
});

test('designer albums preserve every photo, group each set and keep the crop-safe styles in both orientations',()=>{
 for(const t of manifest)for(const mode of ['portrait','landscape']){
  const doc=enrichSignatureInvitation(read('templates/'+t.slug+'.'+mode+'.html'));
  assert.equal((doc.match(/class="inv-album-chapter"/g)||[]).length,5);
  assert.equal((doc.match(/class="inv-shot"/g)||[]).length,15);
  assert.match(doc,/\.inv-chapter-photos \.inv-shot img\{[^}]*object-fit:contain/);
  assert.match(doc,/\.redpop \.inkphoto\{[^}]*border-radius:12px/);
  assert.match(doc,/\.cover h1\{[^}]*overflow-wrap:anywhere/);
  for(let n=1;n<=15;n++)assert.ok(doc.includes('aria-label="Mở ảnh cưới '+n+'"'));
 }
 const src=read('templates/crimson-heritage.portrait.html');
 const opts=readInvitationOptions(src);
 const photos=Array.from({length:7},(_,i)=>'https://abc.supabase.co/storage/v1/object/public/wedding-media/photo-'+i+'.jpg');
 const doc=enrichSignatureInvitation(writeInvitationOptions(src,{...opts,albumUrls:photos}));
 assert.equal((doc.match(/class="inv-album-chapter"/g)||[]).length,3);
 assert.equal((doc.match(/class="inv-shot"/g)||[]).length,7);
 assert.doesNotMatch(doc,/alt="Ảnh cưới minh họa AI [0-9]/);
 for(const url of photos)assert.ok(doc.includes(url));
});
