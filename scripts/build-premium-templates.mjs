// Builds responsive, standalone invitation documents and an insert-only migration.
// Run with node scripts/build-premium-templates.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'templates');
mkdirSync(out, { recursive: true });

const designs = [
  { slug:'ivory-editorial', name:{vi:'Dấu yêu ngà',en:'Ivory Editorial'}, colorLabel:'white', tags:['editorial','elegant','photo'], featured:true, photo:'ivory', theme:'editorial', background:'#f8f5ec', surface:'#fffcf6', ink:'#292b24', accent:'#775b3e', muted:'#615b50', headline:'Together, forever.', subtitle:'Một lời hẹn, một đời thương.', position:'50% 61%' },
  { slug:'crimson-heritage', name:{vi:'Hỷ duyên',en:'Crimson Heritage'}, colorLabel:'red', tags:['traditional','ao-dai','photo'], featured:true, photo:'crimson', theme:'heritage', background:'#681e27', surface:'#f9eed9', ink:'#5f2024', accent:'#9e692b', muted:'#78544a', headline:'囍', subtitle:'Kết tóc se duyên · Trăm năm hạnh phúc', position:'50% 43%' },
  { slug:'garden-vows', name:{vi:'Vườn lời thề',en:'Garden Vows'}, colorLabel:'green', tags:['garden','romantic','photo'], featured:true, photo:'garden', theme:'garden', background:'#e6e9d9', surface:'#f9faf2', ink:'#2f452d', accent:'#5c7450', muted:'#53604b', headline:'Love in bloom', subtitle:'Tình yêu nở hoa, cùng nhau đi mãi.', position:'50% 47%' },
  { slug:'coastal-cinema', name:{vi:'Khúc tình biển',en:'Coastal Cinema'}, colorLabel:'blue', tags:['beach','cinematic','photo'], featured:true, photo:'coast', theme:'cinema', background:'#243c46', surface:'#f1f5f2', ink:'#22383d', accent:'#366b74', muted:'#50676b', headline:'The way to you', subtitle:'Hẹn nhau nơi chân trời.', position:'50% 48%' },
  { slug:'monochrome-muse', name:{vi:'Tình khúc tối giản',en:'Monochrome Muse'}, colorLabel:'dark', tags:['minimal','modern','photo'], featured:false, photo:'mono', theme:'mono', background:'#e9e7e3', surface:'#fff', ink:'#1c1c1c', accent:'#373737', muted:'#5d5d5d', headline:'THE WEDDING', subtitle:'Chung nhịp yêu, chung một nhà.', position:'50% 44%' },
  { slug:'amber-romance', name:{vi:'Mùa thương vàng',en:'Amber Romance'}, colorLabel:'gold', tags:['vintage','warm','photo'], featured:false, photo:'amber', theme:'amber', background:'#efe1c9', surface:'#fdf7ed', ink:'#513626', accent:'#8c4d32', muted:'#765c4b', headline:'Our little forever', subtitle:'Ngày đẹp nhất là ngày có nhau.', position:'50% 50%' },
];
const photoPath = (name) => '/images/templates/'+name+'.webp';
const thumbPath = (photo) => photoPath(photo);
const serif = "'Cormorant', 'Cambria', 'Times New Roman', serif";
const sans = "'Segoe UI', Arial, sans-serif";
const font = readFileSync(join(out,'fonts','cormorant.woff')).toString('base64');
const common = `
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 ${sans};overflow-x:hidden}button{font:inherit;cursor:pointer}button:focus-visible{outline:3px solid var(--accent);outline-offset:4px}img{width:100%;height:100%;object-fit:cover;display:block;object-position:var(--pos)}
@font-face{font-family:Cormorant;src:url('data:font/woff;base64,${font}') format('woff');font-display:swap;font-weight:400}
.cover{min-height:100vh;position:relative;display:grid;align-content:center;justify-items:center;padding:22px 25px 26px;isolation:isolate;overflow:hidden;text-align:center}
.cover-photo{margin:0;overflow:hidden;position:relative;min-width:0;width:100%;height:clamp(250px,48vh,390px)}
.cover-copy{position:relative;z-index:2;max-width:100%;display:flex;flex-direction:column;align-items:center}
.kicker{font-size:10px;letter-spacing:.23em;text-transform:uppercase;margin:0 0 10px;font-weight:600}
.brandline{font:italic 20px/1.1 ${serif};margin:0 0 9px}
.names{font:400 clamp(44px,13vw,65px)/.93 ${serif};letter-spacing:-.045em;margin:0;display:grid;justify-items:center}
.names span{display:block;white-space:nowrap}.names i{font:italic 29px/1 ${serif};letter-spacing:0;margin:4px 0}
.cover-date{font-size:12px;letter-spacing:.17em;margin:15px 0 7px;text-transform:uppercase}
.subtitle{font:italic 17px/1.2 ${serif};margin:0 0 13px}
.open{min-height:42px;border:1px solid currentColor;border-radius:40px;padding:9px 20px;background:transparent;color:inherit;letter-spacing:.06em;font-size:11px;display:inline-flex;gap:10px;align-items:center;justify-content:center}
.open::after{content:'↓';font-size:15px;line-height:1}
.details{background:var(--surface);padding:48px 23px 38px;text-align:center}
.details-inner{max-width:840px;margin:auto}
.rule{display:flex;align-items:center;justify-content:center;gap:12px;color:var(--accent);font-size:14px;margin-bottom:18px}.rule:before,.rule:after{content:'';height:1px;background:currentColor;width:42px;opacity:.6}
h2{font:400 clamp(34px,8vw,54px)/1.02 ${serif};margin:8px 0 14px;letter-spacing:-.02em}
.intro{max-width:460px;margin:0 auto 24px;font-size:14px;color:var(--muted)}
.event{border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);padding:22px 15px;margin:24px auto;max-width:420px;display:grid;gap:8px}
.event strong{font:400 30px/1.05 ${serif};color:var(--ink)}.event p{margin:0;font-size:13px}
.calendar{display:flex;justify-content:center;align-items:center;gap:12px;font:16px ${serif};padding:12px 0}.calendar b{font:400 46px/1 ${serif};border-left:1px solid var(--accent);border-right:1px solid var(--accent);padding:0 14px}
.countdown{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:420px;margin:0 auto 25px}.countdown div{border:1px solid color-mix(in srgb,var(--accent) 30%,transparent);padding:11px 2px}.countdown b{font:400 25px/1 ${serif};display:block}.countdown small{font-size:9px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.timeline{display:grid;gap:12px;margin:23px auto;max-width:420px;text-align:left}.timeline div{display:grid;grid-template-columns:63px 1fr;align-items:center;border-bottom:1px solid color-mix(in srgb,var(--accent) 23%,transparent);padding:9px 0;gap:8px}.timeline time{font:400 21px ${serif};color:var(--accent)}.timeline span{font-size:14px}
.rsvp{max-width:460px;margin:36px auto 0;border-top:1px solid color-mix(in srgb,var(--accent) 30%,transparent);padding-top:28px}.rsvp p{font-size:13px;color:var(--muted)}.choices{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}.choices button{min-height:44px;padding:10px 15px;border:1px solid var(--accent);border-radius:30px;color:var(--accent);background:transparent;font-size:13px}.choices button.selected{background:var(--accent);color:var(--surface)}.answer{min-height:2em;margin:12px auto 0}.signature{font:italic 25px ${serif};margin:35px 0 4px}.demo-note{font-size:11px;color:var(--muted);margin:0}
@media(max-width:330px){.cover{padding-inline:18px}.names{font-size:43px}.cover-photo{height:42vh}.details{padding-inline:16px}}
@media(min-width:700px){.cover{grid-template-columns:1fr 1fr;justify-items:stretch;align-items:center;gap:7%;padding:35px 10%;min-height:100vh}.cover-photo{height:min(76vh,610px);width:100%}.cover-copy{align-self:center;justify-self:center}.names{font-size:clamp(65px,8vw,100px)}.brandline{font-size:29px}.subtitle{font-size:23px}.cover-date{font-size:14px}.kicker{font-size:12px}.details{padding:65px 40px}.open{font-size:13px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}}
`;
const variants = {
  editorial: `.cover{background:#f8f5ec;gap:10px}.cover-photo{width:83%;height:clamp(265px,45vh,380px);outline:1px solid #b8a68b;outline-offset:5px;order:0}.cover-copy{order:1}.cover .brandline{margin-top:4px}.names{font-size:clamp(44px,12vw,62px)}.names span{display:inline}.names i{margin:2px 0}.cover-date{margin-top:8px}.subtitle{margin-bottom:10px}@media(min-width:700px){.cover-photo{height:76vh;width:100%}.names{font-size:clamp(62px,8vw,96px)}}`,
  heritage: `.cover{background:#681e27;color:#ffe9bf;padding:22px 20px;gap:10px}.cover:before,.cover:after{content:'';position:absolute;inset:9px;border:1px solid #d5af70;pointer-events:none}.cover:after{inset:14px;border-color:#a96351}.cover-photo{width:71%;height:clamp(235px,40vh,320px);border:5px double #e9c68b;border-radius:50% 50% 2px 2px;order:0}.cover-copy{order:1}.brandline{font:400 37px/1 ${serif};color:#ffdc98;margin-bottom:6px}.names{font-size:49px}.subtitle{font-size:15px;color:#ffe9bf}.cover-date{margin:8px 0 6px}@media(min-width:700px){.cover{padding:35px 9%}.cover-photo{width:90%;height:75vh}.names{font-size:90px}.brandline{font-size:55px}} `,
  garden: `.cover{background:radial-gradient(ellipse at 50% 0,#faf7e8,#e1e7cf);gap:8px}.cover-photo{width:80%;height:clamp(255px,45vh,350px);border-radius:48% 48% 6px 6px;outline:1px solid #647b5e;outline-offset:6px;box-shadow:0 10px 25px #35543b22}.cover-copy{padding-top:7px}.brandline{color:#5c7450}.cover .names{font-size:51px}.cover-date{margin:8px 0 5px}.open{background:#385639;color:#fff;border-color:#385639}@media(min-width:700px){.cover-photo{width:90%;height:76vh}.cover .names{font-size:90px}}`,
  cinema: `.cover{min-height:100vh;padding:24px 23px 32px;align-content:end;color:white;background:#203d45}.cover-photo{position:absolute;inset:0;width:100%;height:100%;z-index:-2}.cover:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#0a232b08 22%,#0a232b34 40%,#0a232bdb 79%,#0a232bf4);z-index:-1}.cover-copy{align-items:center;width:100%}.names{font-size:64px;line-height:.92}.brandline{letter-spacing:.04em}.open{background:#ffffff21;border-color:#ffffff88}.subtitle{color:#eff6f5}@media(min-width:700px){.cover{display:flex;align-items:flex-end;justify-content:flex-end;padding:48px 6%}.cover-photo img{object-position:50% 48%}.cover:after{background:linear-gradient(90deg,transparent 30%,#071c2588 58%,#071c25e8)}.cover-copy{width:43%}.names{font-size:100px}}`,
  mono: `.cover{background:#f8f7f3;padding:16px 18px;gap:10px}.cover-photo{height:clamp(265px,47vh,380px);width:100%;filter:grayscale(1);border:1px solid #171717}.cover-copy{width:100%;border-top:1px solid #171717;border-bottom:1px solid #171717;padding:11px 5px 13px}.brandline{font:11px/1 ${sans};letter-spacing:.26em}.names{font-size:48px;line-height:.93}.names i{font-style:normal;font-size:22px}.cover-date{margin:8px 0 4px}.open{border-radius:0}.subtitle{font-size:16px}@media(min-width:700px){.cover{padding:28px 10%;gap:7%}.cover-photo{height:76vh}.names{font-size:93px}.cover-copy{padding:35px 12px}}`,
  amber: `.cover{background:#f1e2c8;gap:7px;padding:25px 22px}.cover:before{content:'';position:absolute;inset:9px;border:1px dashed #a4744c77;pointer-events:none}.cover-photo{height:clamp(245px,43vh,350px);width:84%;border:8px solid #fff9ee;box-shadow:0 10px 25px #6b422b22;transform:rotate(-2deg)}.cover-copy{padding-top:10px}.brandline{color:#8c4d32}.names{font-size:51px}.cover-date{margin:8px 0 6px}.open{background:#8c4d32;color:#fff9ee;border-color:#8c4d32}@media(min-width:700px){.cover-photo{height:74vh;width:100%;border-width:13px}.names{font-size:94px}}`,
};
const script = `(()=>{const target=new Date('2027-06-20T11:00:00+07:00').getTime();function tick(){let s=Math.max(0,Math.floor((target-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];document.querySelectorAll('.countdown b').forEach((el,i)=>el.textContent=String(v[i]).padStart(2,'0'))}tick();setInterval(tick,1000);document.querySelector('.open').addEventListener('click',()=>document.querySelector('#details').scrollIntoView({block:'start'}));document.querySelectorAll('.choices button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.choices button').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelector('.answer').textContent=b.dataset.answer==='yes'?'Cảm ơn bạn đã xác nhận! (Bản mẫu)':'Cảm ơn bạn đã phản hồi! (Bản mẫu)'}))})();`;
function render(d, mode) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.name.vi} · Thiệp cưới mẫu</title><style>:root{--bg:${d.background};--surface:${d.surface};--ink:${d.ink};--accent:${d.accent};--muted:${d.muted};--pos:${d.position}}${common}${variants[d.theme]}</style></head><body data-preview="${mode}">
<main><section class="cover" aria-label="Thiệp cưới"><figure class="cover-photo"><img data-template-cover src="${photoPath(d.photo)}" alt="Ảnh cưới minh họa tạo bằng AI của cô dâu và chú rể"></figure><div class="cover-copy"><p class="brandline">${d.headline}</p><p class="kicker">Trân trọng kính mời</p><h1 class="names"><span>Minh Anh</span><i>&amp;</i><span>Gia Huy</span></h1><p class="cover-date">20 · 06 · 2027</p><p class="subtitle">${d.subtitle}</p><button class="open" type="button">Xem lời mời</button></div></section>
<section class="details" id="details"><div class="details-inner"><div class="rule" aria-hidden="true">♡</div><p class="kicker">Save the date</p><h2>Ngày mình chung đôi</h2><p class="intro">Trân trọng kính mời bạn đến dự buổi tiệc thân mật, cùng chúng mình ghi lại những khoảnh khắc hạnh phúc nhất.</p>
<div class="event"><p>CHỦ NHẬT · THÁNG 06 · 2027</p><div class="calendar"><span>Tháng 06</span><b>20</b><span>Chủ nhật</span></div><strong>Lễ thành hôn</strong><p>11:00 · Trung tâm tiệc cưới Hoa Viên</p><p>Thành phố Hồ Chí Minh</p></div>
<p class="kicker">Cùng đếm ngược</p><div class="countdown" aria-label="Đếm ngược đến ngày cưới"><div><b>00</b><small>Ngày</small></div><div><b>00</b><small>Giờ</small></div><div><b>00</b><small>Phút</small></div><div><b>00</b><small>Giây</small></div></div>
<h2>Lịch trình</h2><div class="timeline"><div><time>10:30</time><span>Đón khách &amp; chụp ảnh</span></div><div><time>11:00</time><span>Nghi thức thành hôn</span></div><div><time>11:30</time><span>Tiệc chung vui</span></div></div>
<section class="rsvp"><p class="kicker">RSVP</p><h2>Bạn sẽ đến chứ?</h2><p>Xin vui lòng xác nhận tham dự với chúng mình.</p><div class="choices"><button type="button" aria-pressed="false" data-answer="yes">Mình sẽ đến</button><button type="button" aria-pressed="false" data-answer="no">Rất tiếc, không thể</button></div><p class="answer" role="status" aria-live="polite"></p></section><p class="signature">Minh Anh &amp; Gia Huy</p><p class="demo-note">Bản mẫu · Thông tin và ảnh minh họa có thể thay đổi</p></div></section></main>
<script>${script}</script></body></html>`;
}
const manifest=designs.map(({slug,name,colorLabel,tags,featured,photo})=>({slug,name,category:'wedding',colorLabel,tags,featured,photo:photoPath(photo),thumbnailUrl:thumbPath(photo)}));
const q = (v) => "'"+String(v).replaceAll("'","''")+"'";
const rows=[];
const sqlHtml=(document)=>"replace($html$"+document.replace(font,'__PREMIUM_FONT__')+"$html$, '__PREMIUM_FONT__', premium_font)";
for (const [i,d] of designs.entries()) {
  const portrait=render(d,'portrait'), landscape=render(d,'landscape');
  writeFileSync(join(out,d.slug+'.portrait.html'),portrait);
  writeFileSync(join(out,d.slug+'.landscape.html'),landscape);
  rows.push(`insert into public.wedding_templates (slug,name,category_id,color_label,tags,html_portrait,html_landscape,thumbnail_url,is_featured,is_published,sort_order) values (
${q(d.slug)},${q(JSON.stringify(d.name))}::jsonb,(select id from public.wedding_categories where slug='wedding'),${q(d.colorLabel)},array[${d.tags.map(q).join(',')}]::text[],${sqlHtml(portrait)},${sqlHtml(landscape)},${q(thumbPath(d.photo))},${d.featured},true,${i}) on conflict (slug) do nothing;`);
}
writeFileSync(join(out,'premium-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
writeFileSync(join(root,'supabase','0007_premium_templates.sql'),'-- Generated by scripts/build-premium-templates.mjs; preserves all existing templates.\nDO $premium$\nDECLARE premium_font text := $font$'+font+'$font$;\nBEGIN\n'+rows.join('\n\n')+'\nEND;\n$premium$;\n');
console.log('Built '+designs.length+' premium invitations in both orientations.');
