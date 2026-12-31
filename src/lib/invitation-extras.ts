import { aiAlbums, albumImage } from './ai-albums.ts';
import {readSystemSeason,seasonAlbumPath,isBundledCover,seasonNames,systemGalleryPath,systemCoverIndex} from './invitation-season.ts';
import {renderOpening,openingCss,openingScript} from './invitation-opening.ts';
import {designerCss, renderAlbumChapters, stationeryCss} from './invitation-design.ts';
import { replaceTemplateCover } from './template-cover.ts';
import { readInvitationOptions, type InvitationProfile } from './invitation-options.ts';
// Signature-template chapters are composed at render time, preserving stored customer edits.
const directions: Record<string, {album:string; label:string; photos:string[]; layout:string}> = {
  editorial:{album:'Khung hình của tình yêu',label:'THE PHOTO ESSAY',photos:['mono','vinyl','passport','ivory'],layout:'inv-album-spread'},
  heritage:{album:'Hỷ ảnh · Trăm năm',label:'囍 / HỶ ẢNH',photos:['crimson','passport','garden','ivory'],layout:'inv-album-diptych'},
  journal:{album:'Những ngày mình yêu nhau',label:'PAGES FROM OUR JOURNAL',photos:['garden','amber','pop','ivory'],layout:'inv-album-polaroids'},
  cinema:{album:'Phim ảnh của chúng mình',label:'BEHIND THE SCENES',photos:['coast','amber','ivory','frost'],layout:'inv-album-filmstrip'},
  modern:{album:'LOVE / IN FRAMES',label:'PHOTO STUDY 01—04',photos:['mono','vinyl','ivory','passport'],layout:'inv-album-contact'},
  postcard:{album:'Những tấm bưu thiếp',label:'POSTCARDS FROM US',photos:['amber','coast','garden','ivory'],layout:'inv-album-postcards'},
  vinyl:{album:'The photo album',label:'SIDE B / MEMORY TRACKS',photos:['vinyl','mono','passport','pop'],layout:'inv-album-sleeves'},
  passport:{album:'Những dấu mốc đã qua',label:'TRAVEL LOG · OUR JOURNEY',photos:['passport','coast','garden','amber'],layout:'inv-album-visa'},
  frost:{album:'Khoảnh khắc của hai ta',label:'FROZEN IN TIME',photos:['frost','ivory','vinyl','coast'],layout:'inv-album-glassgrid'},
  luxury:{album:'The private collection',label:'NOIR LUXE / ATELIER',photos:[],layout:'inv-album-spread'},
  korean:{album:'Những ngày dịu dàng',label:'SEOUL WHITE / MOMENTS',photos:[],layout:'inv-album-contact'},
  vietnamese:{album:'Hỷ ảnh Sơn Mai',label:'TRĂM NĂM / HỶ ẢNH',photos:[],layout:'inv-album-diptych'},
  pop:{album:'Ảnh cưới siêu vui!',label:'PHOTO BOOTH!',photos:['pop','garden','crimson','amber'],layout:'inv-album-popgrid'},
};
const escapeAttr=(value:string)=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dateParts=(iso:string)=>{const [year,month,day]=iso.split('-');const date=new Date(iso+'T12:00:00Z');return {year,month,day,vi:day+'/'+month+'/'+year,dot:day+'.'+month+'.'+year,enMonth:date.toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}).toUpperCase(),weekday:date.toLocaleDateString('vi-VN',{weekday:'long',timeZone:'UTC'})}};
function personalizeStoredSample(html:string,p:InvitationProfile):string{
 const d=dateParts(p.ceremonyDate);const esc=escapeAttr;
 const time=(offset:number)=>{const [h,m]=p.ceremonyTime.split(':').map(Number);const total=(h*60+m+offset+1440)%1440;return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')};
 const initials=(name:string)=>name.split(/\s+/).filter(Boolean).map(part=>part[0]).join('').toUpperCase();
 const allCapsMonth=new Date(p.ceremonyDate+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',timeZone:'UTC'}).toUpperCase();
 const swaps:[string,string][]=[
 ['Minh Anh',esc(p.bride)],['Gia Huy',esc(p.groom)],['MINH ANH',esc(p.bride.toUpperCase())],['GIA HUY',esc(p.groom.toUpperCase())],
 ['Trung tâm tiệc cưới Hoa Viên',esc(p.venue)],['Thành phố Hồ Chí Minh (địa điểm mẫu)',esc(p.address)],
 ['2027-06-20T11:00:00+07:00',p.ceremonyDate+'T'+p.ceremonyTime+':00+07:00'],
 ['CHỦ NHẬT · 20/06/2027',d.weekday.toUpperCase()+' · '+d.vi],['20/06/2027',d.vi],['20.06.2027',d.dot],
 ['20 JUN 2027',d.day+' '+d.enMonth+' '+d.year],['20 JUN',d.day+' '+d.enMonth],['20 Jun',d.day+' '+d.enMonth],
 ['20 — 06 — 2027',d.day+' — '+d.month+' — '+d.year],['20·06<br>2027',d.day+'·'+d.month+'<br>'+d.year],
 ['20<span>.06</span>',d.day+'<span>.'+d.month+'</span>'],['20<span>06</span>',d.day+'<span>'+d.month+'</span>'],
 ['20<br>06',d.day+'<br>'+d.month],['<strong>11:00</strong>','<strong>'+p.ceremonyTime+'</strong>'],
 ['<time>10:30</time>','<time>'+time(-30)+'</time>'],['<time>11:00</time>','<time>'+time(0)+'</time>'],['<time>11:30</time>','<time>'+time(30)+'</time>'],
 ['JUNE 2027',allCapsMonth+' '+d.year],['· 2027','· '+d.year],['✳ 2027','✳ '+d.year],['<br>2027','<br>'+d.year],
 ['MA / GH',esc(initials(p.bride))+' / '+esc(initials(p.groom))],['M &amp; G',esc(initials(p.bride))+' &amp; '+esc(initials(p.groom))],
 ['M&lt;ANH&lt;&lt;G&lt;HUY&lt;&lt;&lt;20062027',esc(initials(p.bride))+'&lt;&lt;'+esc(initials(p.groom))+'&lt;&lt;&lt;'+d.day+d.month+d.year]
 ];
 // A single replacement pass prevents names containing old names from being replaced twice.
 const keys=swaps.map(([k])=>k).sort((a,b)=>b.length-a.length);const safeRegex=keys.map(k=>Array.from(k).map(ch=>[46,42,43,63,94,36,123,125,40,41,124,91,93,92].includes(ch.charCodeAt(0))?String.fromCharCode(92)+ch:ch).join('')).join('|');
 const map=new Map(swaps);return html.replace(new RegExp(safeRegex,'g'),m=>map.get(m)??m);
}
export function signatureDirection(html:string):string | null {
  const match=html.match(/<body\b[^>]*\bdata-art-direction="([a-z]+)"/i);
  return match && Object.hasOwn(directions,match[1]) ? match[1] : null;
}
const css=`
.inv-extra{padding:clamp(24px,5vw,64px) clamp(16px,5vw,65px);max-width:1100px;margin:auto;overflow:hidden}.inv-extra h2{font-size:clamp(29px,7vw,60px);line-height:1.03;margin:8px 0 18px;text-wrap:balance}.inv-extra p{max-width:65ch}.inv-extra-eyebrow{font:700 10px/1.3 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.8}.inv-extra-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:24px 0}.inv-shot{display:block;width:100%;min-width:0;aspect-ratio:1;border:0;padding:0;position:relative;background:transparent;color:inherit;overflow:hidden;text-align:left;cursor:zoom-in}.inv-shot img{height:100%;width:100%;object-fit:contain;object-position:center;background:#00000010;transition:transform .5s}.inv-shot:hover img{transform:scale(1.045)}.inv-shot span{position:absolute;bottom:8px;left:8px;padding:3px 7px;background:#151515b8;color:#fff;font:11px monospace}.inv-extra small{font-size:11px;opacity:.9}.inv-extras-title{border-bottom:1px solid currentColor;padding-bottom:18px}.inv-families,.inv-locations{display:grid;gap:16px;margin:20px 0}.inv-family,.inv-venue,.inv-milestone{border:1px solid currentColor;padding:16px;min-width:0}.inv-family strong,.inv-venue strong{display:block;font-size:18px}.inv-family p,.inv-venue p{margin:6px 0}.inv-milestones{display:grid;gap:10px}.inv-milestone span{font:700 11px monospace;letter-spacing:.08em}.inv-milestone p{margin:8px 0 0}.inv-venue button,.inv-form button,.inv-lightbox button{border:1px solid currentColor;background:var(--button);color:var(--buttonText);padding:10px 14px;min-height:44px;cursor:pointer;font:700 13px/1.3 Arial,sans-serif}.inv-form{display:grid;gap:10px;max-width:620px}.inv-form label{font-weight:600;display:grid;gap:7px;line-height:1.4}.inv-form input,.inv-form textarea{width:100%;padding:12px;border:1px solid currentColor;background:var(--bg);color:var(--ink);font:inherit;border-radius:4px;box-sizing:border-box}.inv-form textarea{min-height:110px;resize:vertical}.inv-form input[type=checkbox]{width:18px;height:18px;accent-color:var(--button)}.inv-form .inv-consent{display:flex;align-items:start;font-size:11px;font-weight:400}.inv-form button:disabled{opacity:.6;cursor:not-allowed}.inv-status{min-height:1.5em;margin:0}.inv-wishes{display:grid;gap:12px;margin-top:20px;max-width:620px}.inv-wish{padding:14px;border:1px solid currentColor;overflow-wrap:anywhere}.inv-wish p{margin:7px 0 0;white-space:pre-wrap}.inv-thanks{text-align:center;padding-block:70px}.inv-thanks p{margin-inline:auto}.inv-thanks strong{display:block;font-size:clamp(24px,5vw,40px);margin-top:22px}.inv-lightbox{width:min(95vw,900px);max-width:none;max-height:95vh;padding:12px;border:0;background:#171717;color:#fff;overflow:auto}.inv-lightbox::backdrop{background:#000d}.inv-lightbox img{width:auto;height:auto;max-width:100%;max-height:min(68vh,710px);margin:auto;object-fit:contain;background:#111}.inv-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px}.inv-controls button{background:#f7f7f7;color:#191919;margin:0;min-width:44px;flex:none}.inv-controls .inv-close{margin-left:auto}.inv-controls strong{font:13px Arial,sans-serif}.inv-map-label{font-size:11px;opacity:.8}.inv-extra-nav{display:flex;align-items:center;padding:10px 16px;flex-wrap:wrap;gap:8px;margin:12px 0}.inv-season-choice{padding-inline:0}.inv-season-choice button{min-width:55px;height:44px;flex:none}.inv-season-choice button[aria-pressed=true]{background:var(--button);color:var(--buttonText)}.inv-extra-nav button{font:700 11px Arial,sans-serif;color:var(--ink);background:transparent;border:1px solid currentColor;padding:9px;min-height:44px}
.inv-album-spread .inv-shot:first-child{grid-column:span 2;aspect-ratio:16/10}.inv-album-spread .inv-shot:last-child{grid-column:span 2;aspect-ratio:16/8}.inv-album-diptych .inv-shot{border:5px double #f2bc65}.inv-album-polaroids .inv-shot,.inv-album-postcards .inv-shot{background:#fff4dd;border:8px solid #fff4dd;border-bottom-width:26px;transform:rotate(-2deg);box-shadow:0 4px 12px #0002}.inv-album-polaroids .inv-shot:nth-child(even),.inv-album-postcards .inv-shot:nth-child(even){transform:rotate(2deg)}.inv-album-filmstrip .inv-extra-grid{display:flex;overflow:auto;scroll-snap-type:x mandatory;padding:12px 0;border-block:8px dotted currentColor}.inv-album-filmstrip .inv-shot{flex:0 0 82%;aspect-ratio:16/10;scroll-snap-align:start}.inv-album-contact .inv-extra-grid{gap:3px;background:currentColor;padding:3px}.inv-album-contact .inv-shot{filter:grayscale(1);aspect-ratio:1}.inv-album-sleeves .inv-shot{aspect-ratio:1;border:4px solid #c5b3d4}.inv-album-sleeves .inv-shot:nth-child(2){border-radius:50%}.inv-album-visa .inv-shot{border:3px dashed #d6bd7f;border-radius:12px;aspect-ratio:4/5}.inv-album-glassgrid .inv-shot{border-radius:22px;border:1px solid #dceeff77;box-shadow:0 14px 24px #0003}.inv-album-glassgrid .inv-shot:first-child{grid-column:span 2;aspect-ratio:16/10}.inv-album-popgrid .inv-shot{border:3px solid #241b20;box-shadow:4px 4px 0 #241b20}.inv-album-popgrid .inv-shot:nth-child(2){transform:rotate(2deg)}[data-art-direction=pop] .inv-family,[data-art-direction=pop] .inv-venue,[data-art-direction=pop] .inv-wish{background:#ffe649;box-shadow:4px 4px 0 #231f21;border-width:3px}[data-art-direction=journal] .inv-family,[data-art-direction=postcard] .inv-venue{background:#fff4d4;border-style:dashed}[data-art-direction=frost] .inv-family,[data-art-direction=frost] .inv-venue,[data-art-direction=frost] .inv-wish{background:#ffffff12;border-color:#ffffff60;border-radius:18px}[data-art-direction=heritage] .inv-extra h2{color:#ffe5a6}[data-art-direction=modern] .inv-extra h2{font-family:Arial,sans-serif;font-weight:900;letter-spacing:-.05em}[data-art-direction=cinema] .inv-extra-eyebrow{font-family:monospace}[data-art-direction=vinyl] .inv-extras-title{border-style:dashed}
@media(min-width:700px){.inv-extra-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.inv-album-spread .inv-shot:first-child,.inv-album-spread .inv-shot:last-child,.inv-album-glassgrid .inv-shot:first-child{grid-column:span 2;aspect-ratio:4/3}.inv-families,.inv-locations{grid-template-columns:1fr 1fr}.inv-milestones{grid-template-columns:repeat(3,1fr)}.inv-album-filmstrip .inv-shot{flex-basis:45%}}
@media(max-width:699px){.magazine{height:100svh;min-height:560px;gap:7px}.magazine .feature-photo{min-height:0;height:0;max-height:none;flex:1 1 0}.magazine .headline h1{font-size:clamp(32px,10vw,43px);line-height:.92}.magazine .giant{font-size:clamp(65px,23vw,150px)}.magazine .headline .go{padding:7px}.redpop .inkphoto{border-radius:125px 125px 10px 10px}.redpop .inkphoto img{object-position:50% 16%}}
@media(prefers-reduced-motion:reduce){.inv-shot img{transition:none}}
`;
const script=`(()=>{
const d=document,all=[...d.querySelectorAll('.inv-shot')],box=d.querySelector('.inv-lightbox');
const fullImage=box.querySelector('img'),photoNumber=box.querySelector('.inv-index');
let index=0;
function show(i){
 index=(i+all.length)%all.length;
 const image=all[index].querySelector('img');
 fullImage.src=image.src;
 fullImage.alt=image.alt;
 photoNumber.textContent=(index+1)+' / '+all.length;
}
all.forEach((button,i)=>button.addEventListener('click',()=>{show(i);box.showModal()}));
box.querySelector('.inv-prev').addEventListener('click',()=>show(index-1));
box.querySelector('.inv-next').addEventListener('click',()=>show(index+1));
box.querySelector('.inv-close').addEventListener('click',()=>box.close());
box.addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
 event.preventDefault();
 show(index+(event.key==='ArrowLeft'?-1:1));
});
let touchStart;
box.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0]},{passive:true});
box.addEventListener('touchcancel',()=>{touchStart=null});
box.addEventListener('touchend',event=>{
 if(!touchStart)return;
 const touch=event.changedTouches[0],dx=touch.clientX-touchStart.clientX,dy=touch.clientY-touchStart.clientY;
 touchStart=null;
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(index+(dx<0?1:-1));
},{passive:true});
d.querySelectorAll('.inv-film-controls').forEach(controls=>{
 const rail=controls.previousElementSibling,buttons=[...controls.querySelectorAll('button')],count=controls.querySelector('output');
 const position=()=>Math.round(rail.scrollLeft/(rail.clientWidth||1));
 function update(){
  const current=position(),last=rail.children.length-1;
  count.textContent=(current+1)+' / '+(last+1);
  buttons[0].setAttribute('aria-disabled',String(current===0));
  buttons[1].setAttribute('aria-disabled',String(current===last));
 }
 buttons.forEach(button=>button.addEventListener('click',()=>{
  if(button.getAttribute('aria-disabled')==='true')return;
  rail.scrollTo({left:(position()+Number(button.dataset.invFilmStep))*rail.clientWidth});
 }));
 rail.addEventListener('scroll',update,{passive:true});
 new ResizeObserver(update).observe(rail);
 controls.dataset.ready='';
 update();
});
d.querySelectorAll('[data-inv-section]').forEach(button=>button.addEventListener('click',()=>d.getElementById(button.dataset.invSection)?.scrollIntoView()));
d.querySelectorAll('[data-inv-season]').forEach(b=>b.addEventListener('click',()=>{const season=b.dataset.invSeason;if(!['spring','summer','autumn','winter'].includes(season))return;d.querySelectorAll('[data-inv-season]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));all.forEach((shot,i)=>{shot.querySelector('img').src='/images/templates/seasons/'+season+'/'+String(i+1).padStart(2,'0')+'.webp'})}));
const form=d.querySelector('.inv-form'),status=d.querySelector('.inv-status'),list=d.querySelector('.inv-wishes'),send=form.querySelector('button');let ready=false;
function post(type,payload){parent.postMessage({channel:'hezb-invitation',type,...payload},'*')}
function showWishes(rows){list.replaceChildren();if(!rows.length){list.textContent='Chưa có lời chúc được duyệt. Hãy là người đầu tiên!';return}rows.slice(0,30).forEach(row=>{const a=d.createElement('article');a.className='inv-wish';const n=d.createElement('strong'),p=d.createElement('p');n.textContent=String(row.name||'');p.textContent=String(row.message||'');a.append(n,p);list.append(a)})}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.channel!=='hezb-invitation')return;const m=e.data;if(m.type==='wishes'){ready=m.available===true;send.disabled=!ready;showWishes(ready&&Array.isArray(m.rows)?m.rows:[]);if(!ready)list.textContent='Sổ lưu bút đang chờ kích hoạt. Lời chúc thật chưa được lưu.';status.textContent=ready?'':'Sổ lời chúc đang được thiết lập. Vui lòng thử lại sau.'}if(m.type==='result'){send.disabled=!ready;status.textContent=m.ok?'Cảm ơn bạn! Lời chúc đã được gửi và đang chờ duyệt.':String(m.message||'Chưa gửi được. Vui lòng thử lại.');if(m.ok)form.reset()}});
function submitWish(){if(!ready||!form.reportValidity())return;const n=form.querySelector('[name=name]').value.trim(),m=form.querySelector('[name=message]').value.trim();if(!n||!m||!form.querySelector('[name=consent]').checked){status.textContent='Vui lòng nhập đủ thông tin và đồng ý công khai lời chúc.';return}send.disabled=true;status.textContent='Đang gửi…';post('submit',{name:n,message:m,consent:true});}send.addEventListener('click',submitWish);form.addEventListener('submit',e=>{e.preventDefault();submitWish()});d.querySelectorAll('.inv-map').forEach(b=>b.addEventListener('click',()=>post('map',{query:b.dataset.query})));post('ready',{});})();`;
export function enrichSignatureInvitation(html:string, coverOnly = false, renderOptions:{opening?:boolean}={}):string {
  const theme=signatureDirection(html); if(!theme||html.includes('id="inv-album"'))return html;
  html=html.replaceAll('alt="Ảnh cưới minh họa AI của cô dâu chú rể"','alt="Ảnh cưới minh họa của cô dâu chú rể"');
  const spec=directions[theme]; const options=readInvitationOptions(html);const profile=options.profile; const ceremony=dateParts(profile.ceremonyDate); const brideDay=dateParts(profile.brideDate);
  if(html.includes('name="hezb-invitation-options"'))html=personalizeStoredSample(html,profile);
  const defaultSeasons:Record<string,string>={editorial:'spring',heritage:'autumn',journal:'spring',cinema:'summer',modern:'winter',postcard:'autumn',vinyl:'winter',passport:'summer',frost:'winter',pop:'spring',luxury:'winter',korean:'spring',vietnamese:'autumn'};
  const systemSeason=readSystemSeason(html);
  const season=systemSeason&&systemSeason!=='off'?systemSeason:options.season||defaultSeasons[theme];
  const chosenAlbum=aiAlbums.find(a=>a.slug===options.galleryAlbum);
  const systemActive=systemSeason&&systemSeason!=='off'?systemSeason:undefined;
  const urls=options.albumUrls.length?options.albumUrls:chosenAlbum?Array.from({length:chosenAlbum.photoCount},(_,i)=>albumImage(chosenAlbum.slug,i+1)):Array.from({length:15},(_,i)=>systemActive?systemGalleryPath(systemActive,i+1):seasonAlbumPath(season,i+1));
  if(options.useAlbumCover&&urls[0])html=replaceTemplateCover(html,urls[0]);
  else if((chosenAlbum||systemActive)&&!options.albumUrls.length&&isBundledCover(html))html=replaceTemplateCover(html,chosenAlbum?urls[0]:urls[systemCoverIndex(theme)-1]??urls[0]);
  const layout=options.albumLayout&&options.albumLayout!=='concept'?({'feature':'inv-album-spread','mosaic':'inv-album-glassgrid','filmstrip':'inv-album-filmstrip','polaroids':'inv-album-polaroids','contact':'inv-album-contact'}[options.albumLayout]??spec.layout):spec.layout;
  const fonts={serif:'Georgia,serif',sans:'Arial,sans-serif',mono:'monospace'};
  const fontCss=options.fontStyle&&options.fontStyle!=='concept'?`h1,h2,h3,.cover h1,.inv-extra h2,.inv-chapter-title h3{font-family:${fonts[options.fontStyle]}!important}`:'';
  const showOpening=!coverOnly&&renderOptions.opening===true&&options.openingEffect!==false;
  const seasonLabel=chosenAlbum?`<p class="inv-system-season">${escapeAttr(chosenAlbum.name.vi)}</p>`:systemSeason&&systemSeason!=='off'?`<p class="inv-system-season">Album theo hệ thống · ${seasonNames[systemSeason]}</p>`:'';

  const position = html.includes('name="hezb-invitation-options"')
    ? `.cover img[data-template-cover]{object-position:${options.coverX}% ${options.coverY}%!important}`
    : '';
  if (coverOnly) {
    return html.replace('</head>', () => `<style>${designerCss}${stationeryCss}${fontCss}${position}.cover ~ *{display:none!important}</style></head>`);
  }
  const photos=renderAlbumChapters(theme,urls,!options.albumUrls.length);
  const gift=(label:string,url:string,account:string)=>`<article class="inv-venue"><strong>${label}</strong>${url?`<img class="inv-qr" src="${escapeAttr(url)}" alt="Mã QR mừng cưới ${label}"><p>${escapeAttr(account)}</p><small>Kiểm tra tên người nhận trên ứng dụng ngân hàng trước khi chuyển khoản.</small>`:'<div class="inv-qr-empty" aria-label="Chưa có mã QR">QR<br><small>Chưa cấu hình</small></div><p>Chưa có thông tin tài khoản · Không chuyển tiền vào thiệp mẫu.</p>'}</article>`;
  const sections=`<section class="inv-extra" id="inv-story"><div class="inv-extras-title"><div class="inv-extra-eyebrow">Our story</div><h2>Chuyện của hai chúng mình</h2><p>${escapeAttr(profile.story)}</p></div><div class="inv-milestones"><div class="inv-milestone"><span>GẶP NHAU</span><p>Một lời chào mở đầu câu chuyện.</p></div><div class="inv-milestone"><span>CẦU HÔN</span><p>Chúng mình chọn đi cùng nhau.</p></div><div class="inv-milestone"><span>${ceremony.year} · VỀ CHUNG NHÀ</span><p>Một ngày mới, một chặng đường mới.</p></div></div><h2>Hai gia đình</h2><div class="inv-families"><div class="inv-family"><strong>Nhà gái · ${escapeAttr(profile.bride)}</strong><p>Ông bà: ${escapeAttr(profile.brideParents)}</p></div><div class="inv-family"><strong>Nhà trai · ${escapeAttr(profile.groom)}</strong><p>Ông bà: ${escapeAttr(profile.groomParents)}</p></div></div></section>
<section class="inv-extra ${layout}" id="inv-album"><div class="inv-extras-title"><div class="inv-extra-eyebrow">${spec.label}</div><h2>${spec.album}</h2><p>Một bộ ảnh, nhiều khoảnh khắc. Chạm vào ảnh để xem trọn khung hình.</p></div>${options.albumUrls.length?'':(systemSeason||chosenAlbum)?seasonLabel:`<div class="inv-extra-nav inv-season-choice" aria-label="Chọn mùa cho album">${[['spring','Xuân'],['summer','Hạ'],['autumn','Thu'],['winter','Đông']].map(([key,label])=>`<button type="button" data-inv-season="${key}" aria-pressed="${key===season}">${label}</button>`).join('')}</div>`}<div class="inv-extra-grid">${photos}</div><small>${options.albumUrls.length?'Album ảnh cưới':'Album ảnh minh họa'} · Nhấn vào ảnh để xem toàn màn hình, vuốt hoặc bấm mũi tên để chuyển ảnh.</small></section>
<section class="inv-extra" id="inv-venue"><div class="inv-extras-title"><div class="inv-extra-eyebrow">Wedding events</div><h2>Nơi chúng mình đón bạn</h2></div><div class="inv-locations"><article class="inv-venue"><strong>Lễ vu quy</strong><p>${profile.brideTime} · ${brideDay.weekday}, ${brideDay.vi}</p><p>${escapeAttr(profile.brideVenue)}</p><p>Thông tin mẫu có thể thay đổi trong trang quản trị.</p></article><article class="inv-venue"><strong>Lễ thành hôn &amp; tiệc cưới</strong><p>${profile.ceremonyTime} · ${ceremony.weekday}, ${ceremony.vi}</p><p>${escapeAttr(profile.venue)} · ${escapeAttr(profile.address)}</p><button type="button" class="inv-map" data-query="${escapeAttr(profile.address==='TP. Hồ Chí Minh'?profile.address:profile.venue+', '+profile.address)}">Xem khu vực trên bản đồ</button><p class="inv-map-label">Địa điểm minh họa, bản đồ mở ở chế độ toàn màn hình.</p></article></div><small>Thông tin mẫu; ngày giờ, gia đình và địa chỉ được thay đổi khi làm thiệp thực tế.</small></section>
<section class="inv-extra" id="inv-gifts"><div class="inv-extras-title"><div class="inv-extra-eyebrow">Wedding gifts</div><h2>Mừng cưới online</h2><p>Sự có mặt của bạn là món quà quý nhất. Nếu muốn, bạn có thể gửi một chút yêu thương qua mã QR của cô dâu hoặc chú rể.</p></div><div class="inv-locations">${gift("Cô dâu",options.brideQr,options.brideAccount)}${gift("Chú rể",options.groomQr,options.groomAccount)}</div></section><section class="inv-extra" id="inv-guestbook"><div class="inv-extras-title"><div class="inv-extra-eyebrow">Guestbook · Sổ lưu bút</div><h2>Gửi lời chúc đến hai bạn</h2><p>Một lời chúc nhỏ cũng là món quà lớn đối với chúng mình.</p></div><form class="inv-form"><label>Tên của bạn<input name="name" autocomplete="name" maxlength="60" required placeholder="Tên hiển thị"></label><label>Lời chúc<textarea name="message" maxlength="500" required placeholder="Viết lời chúc chân thành của bạn…"></textarea></label><label class="inv-consent"><input type="checkbox" name="consent" required><span>Tôi đồng ý tên và lời chúc sẽ được hiển thị công khai sau khi quản trị viên duyệt. Không nhập số điện thoại hoặc thông tin riêng tư.</span></label><button type="button" disabled>Gửi lời chúc</button><p class="inv-status" role="status">Mở thiệp toàn màn hình để gửi lời chúc.</p></form><h3>Lời chúc từ bạn bè</h3><div class="inv-wishes" aria-live="polite">Lời chúc đã duyệt sẽ xuất hiện tại đây.</div></section>
<section class="inv-extra inv-thanks"><div class="inv-extra-eyebrow">THANK YOU</div><h2>Cảm ơn vì đã đến</h2><p>${escapeAttr(profile.thanks)}</p><strong>${escapeAttr(profile.bride)} &amp; ${escapeAttr(profile.groom)}</strong></section>`;
  // Replace the original mock wish widget; its listener tolerates an empty list.
  const clean=html.replace(/<div class="wish">[\s\S]*?<\/div>/gi,'');
  const nav='<nav class="inv-extra inv-extra-nav" aria-label="Các phần của thiệp"><button type="button" data-inv-section="inv-story">Chuyện tình</button><button type="button" data-inv-section="inv-album">Album ảnh</button><button type="button" data-inv-section="inv-venue">Địa điểm</button><button type="button" data-inv-section="inv-gifts">Mừng cưới</button><button type="button" data-inv-section="inv-guestbook">Lời chúc</button></nav>';
  return clean.replace('</head>',()=>`<style>${css}${designerCss}${stationeryCss}${fontCss}${showOpening?openingCss:''}.inv-system-season{font-size:13px;font-weight:700;margin:16px 0}.inv-qr,.inv-qr-empty{display:block;width:min(220px,100%);aspect-ratio:1;margin:15px auto;object-fit:contain;background:#fff;padding:10px;color:#222}.inv-qr-empty{border:2px dashed #888;display:grid;place-content:center;text-align:center;font-weight:900;font-size:28px}.inv-qr-empty small{font-size:11px}${position}</style></head>`).replace(/(<section class="cover[\s\S]*?<\/section>)/i,'$1'+nav).replace(/<footer class="ending">/,()=>sections+'<footer class="ending">').replace('</body>',()=>`<dialog class="inv-lightbox" aria-label="Album ảnh cưới"><img alt="Ảnh cưới phóng lớn"><div class="inv-controls"><button class="inv-prev" type="button" aria-label="Ảnh trước"><span class="inv-icon inv-icon-prev" aria-hidden="true"></span></button><strong class="inv-index" role="status"></strong><button class="inv-next" type="button" aria-label="Ảnh tiếp theo"><span class="inv-icon inv-icon-next" aria-hidden="true"></span></button><button class="inv-close" type="button">Đóng</button></div></dialog><script>${script}</script>${showOpening?renderOpening(theme,profile.bride,profile.groom,ceremony.vi)+'<script>'+openingScript+'</script>':''}</body>`);
}
