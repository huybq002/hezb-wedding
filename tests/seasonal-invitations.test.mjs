import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setSystemSeason,readSystemSeason,systemGalleryPath} from '../src/lib/invitation-season.ts';
import {enrichSignatureInvitation} from '../src/lib/invitation-extras.ts';
import {buildSrcdoc} from '../src/lib/template-frame.ts';
import {readInvitationOptions,writeInvitationOptions} from '../src/lib/invitation-options.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const templates=[...JSON.parse(read('templates/signature-manifest.json')),...JSON.parse(read('templates/designer-expansion-manifest.json'))];
test('system season wins over previous template choice and controls all demo photos',()=>{
 for(const t of templates)for(const season of ['spring','summer','autumn','winter']){
  const original=read('templates/'+t.slug+'.portrait.html');const old=writeInvitationOptions(original,{...readInvitationOptions(original),season:'autumn'});
  const html=setSystemSeason(old,season);
  assert.equal(readSystemSeason(html),season);
  const render=enrichSignatureInvitation(html);
  assert.match(render,/Album theo hệ thống/);
  assert.equal((render.match(/class="inv-shot"/g)||[]).length,15);
  for(let i=1;i<=15;i++)assert.ok(render.includes(systemGalleryPath(season,i)));
  assert.doesNotMatch(render,/data-inv-season="/);
 }
});
test('auto uses Vietnam calendar, system off uses concept, uploaded client assets never overwritten',()=>{
 const original=read('templates/garden-vows.portrait.html');
 assert.equal(readSystemSeason(setSystemSeason(original,'auto',new Date('2027-02-28T18:00:00Z'))),'spring');
 const albumUrl='https://abc.supabase.co/storage/v1/object/public/wedding-media/photo.jpg';
 const coverUrl='https://abc.supabase.co/storage/v1/object/public/wedding-media/cover.jpg';
 const custom=writeInvitationOptions(original.replaceAll('/images/templates/garden.webp',coverUrl),{...readInvitationOptions(original),albumUrls:[albumUrl]});
 const result=enrichSignatureInvitation(setSystemSeason(custom,'winter'));
 assert.ok(result.includes('data-template-cover src="'+coverUrl+'"'));assert.ok(result.includes('src="'+albumUrl+'"'));
 assert.equal((result.match(/class="inv-shot"/g)||[]).length,1);
 assert.match(enrichSignatureInvitation(setSystemSeason(original,'off')),/\/seasons\/spring\/01.webp/);
});
test('all 13 concepts have their own opening, opt-out, and safe custom typography/layout',()=>{
 for(const t of templates){
  const source=read('templates/'+t.slug+'.portrait.html');
  const normal=buildSrcdoc(source,'example.test','https://example.test');
  assert.doesNotMatch(normal,/class="inv-opening"/);
  const live=buildSrcdoc(source,'example.test','https://example.test','interactive',{opening:true});
  assert.ok(live.includes('data-opening="'+t.theme+'"'));assert.ok(live.includes('aria-modal="true"'));
  for(const match of live.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(match[1]));
  const custom=writeInvitationOptions(source,{...readInvitationOptions(source),openingEffect:false,fontStyle:'mono',albumLayout:'filmstrip'});
  const render=buildSrcdoc(custom,'example.test','https://example.test','interactive',{opening:true});
  assert.doesNotMatch(render,/class="inv-opening"/);assert.match(render,/class="inv-extra inv-album-filmstrip"/);assert.match(render,/font-family:monospace!important/);
 }
});
test('every catalog photo exists and explicit album is persisted without replacing client uploads',async()=>{
 const {aiAlbums,albumImage,totalAiAlbumPhotos}=await import('../src/lib/ai-albums.ts');
 const {createHash}=await import('node:crypto');
 assert.equal(aiAlbums.length,14);
 assert.equal(totalAiAlbumPhotos,210);
 const {existsSync}=await import('node:fs');
 for(const album of aiAlbums){
  assert.equal(album.photoCount,15,album.slug+' photo count');
  const hashes=Array.from({length:album.photoCount},(_,i)=>createHash('sha256').update(readFileSync(new URL('../public'+albumImage(album.slug,i+1),import.meta.url))).digest('hex'));
  assert.equal(new Set(hashes).size,15,album.slug+' unique photo files');
  assert.equal(new Set(Array.from({length:album.photoCount},(_,i)=>albumImage(album.slug,i+1))).size,album.photoCount,album.slug+' unique paths');
  assert.ok(album.featured.every(i=>i>=1&&i<=album.photoCount),album.slug+' featured range');
  for(let i=1;i<=album.photoCount;i++)assert.ok(existsSync(new URL('../public'+albumImage(album.slug,i),import.meta.url)),album.slug+' '+i);
  const src=read('templates/garden-vows.portrait.html');
  const html=writeInvitationOptions(src,{...readInvitationOptions(src),galleryAlbum:album.slug});
  assert.equal(readInvitationOptions(html).galleryAlbum,album.slug);
  const rendered=enrichSignatureInvitation(setSystemSeason(html,'winter'));
  for(let i=1;i<=album.photoCount;i++)assert.ok(rendered.includes(albumImage(album.slug,i)));
  assert.equal((rendered.match(/class="inv-shot"/g)||[]).length,album.photoCount);
 }
});

for(const slug of ['saigon','dalat','coast','studio','picnic','spring-garden','summer-villa','autumn-silk'])test('luxury '+slug+' refresh uses 15 distinct native-resolution standalone WebP files',async()=>{
 const {albumImage}=await import('../src/lib/ai-albums.ts');
 const paths=Array.from({length:15},(_,i)=>albumImage(slug,i+1));
 assert.deepEqual(paths.map(path=>Number(path.match(/(\d+)\.webp$/)[1])).sort((a,b)=>a-b),Array.from({length:15},(_,i)=>41+i));
 let portraits=0,landscapes=0;
 for(const path of paths){
  const bytes=readFileSync(new URL('../public'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF',path);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',path);
  let width=0,height=0;
  for(let i=12;i+8<=bytes.length;){
   const kind=bytes.toString('ascii',i,i+4),length=bytes.readUInt32LE(i+4),offset=i+8;
   if(kind==='VP8X'&&length>=10){width=1+bytes.readUIntLE(offset+4,3);height=1+bytes.readUIntLE(offset+7,3);break;}
   if(kind==='VP8 '&&length>=10){width=bytes.readUInt16LE(offset+6)&0x3fff;height=bytes.readUInt16LE(offset+8)&0x3fff;break;}
   if(kind==='VP8L'&&length>=5){const packed=bytes.readUInt32LE(offset+1);width=1+(packed&0x3fff);height=1+((packed>>>14)&0x3fff);break;}
   i=offset+length+(length%2);
  }
  assert.ok(Math.min(width,height)>=1024,path+' native dimensions '+width+'×'+height);
  if(width<height)portraits++;
  if(width>height)landscapes++;
 }
 assert.ok(portraits>=4 && landscapes>=4,'editorial mix of portrait and landscape');
});
