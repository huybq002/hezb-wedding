// Generates the ten demo templates (portrait 360x640, landscape 1280x720) into wedding/templates/.
// Output is committed; rerun with: node scripts/build-templates.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates');
mkdirSync(root, { recursive: true });

const SERIF = "'Cambria','Times New Roman',serif";
const SANS = "'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";

const manifest = [
  { slug: 'sky-veil', name: { vi: 'Mây trời', en: 'Sky Veil' }, category: 'wedding', colorLabel: 'blue', tags: ['light', 'envelope', 'hearts'], featured: true },
  { slug: 'blush-pearl', name: { vi: 'Ngọc hồng', en: 'Blush Pearl' }, category: 'wedding', colorLabel: 'pink', tags: ['romantic', 'petals'], featured: true },
  { slug: 'golden-hour', name: { vi: 'Hoàng hôn vàng', en: 'Golden Hour' }, category: 'wedding', colorLabel: 'gold', tags: ['warm', 'sparkle'], featured: true },
  { slug: 'sage-garden', name: { vi: 'Vườn xanh', en: 'Sage Garden' }, category: 'engagement', colorLabel: 'green', tags: ['garden', 'leaves'], featured: false },
  { slug: 'midnight-stars', name: { vi: 'Đêm sao', en: 'Midnight Stars' }, category: 'wedding', colorLabel: 'navy', tags: ['dark', 'stars'], featured: true },
  { slug: 'lilac-dream', name: { vi: 'Giấc mơ tím', en: 'Lilac Dream' }, category: 'engagement', colorLabel: 'purple', tags: ['soft', 'bokeh'], featured: false },
  { slug: 'rose-ribbon', name: { vi: 'Ruy băng hồng', en: 'Rose Ribbon' }, category: 'wedding', colorLabel: 'red', tags: ['ribbon', 'classic'], featured: false },
  { slug: 'ocean-breeze', name: { vi: 'Gió biển', en: 'Ocean Breeze' }, category: 'wedding', colorLabel: 'teal', tags: ['wave', 'beach'], featured: false },
  { slug: 'vintage-letter', name: { vi: 'Thư xưa', en: 'Vintage Letter' }, category: 'engagement', colorLabel: 'brown', tags: ['vintage', 'stamp'], featured: false },
  { slug: 'confetti-joy', name: { vi: 'Pháo giấy', en: 'Confetti Joy' }, category: 'wedding', colorLabel: 'multi', tags: ['party', 'confetti'], featured: false },
];

const palettes = {
  'sky-veil': { bg: '#EAF2FF', bg2: '#F8FAFF', ink: '#1E2A5A', accent: '#6D5BF0', btn: '#4F46E5', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.78)' },
  'blush-pearl': { bg: '#FDE9F1', bg2: '#FFF7FA', ink: '#5A2742', accent: '#D9668F', btn: '#9D2F5C', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.78)' },
  'golden-hour': { bg: '#FFE9B8', bg2: '#FFF8E6', ink: '#4A3410', accent: '#E0A12B', btn: '#8A5A0B', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.7)' },
  'sage-garden': { bg: '#DDEEDF', bg2: '#F2F8F2', ink: '#1F4A33', accent: '#4F8A5B', btn: '#2F6B45', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.78)' },
  'midnight-stars': { bg: '#0F1535', bg2: '#1D2554', ink: '#F1F3FF', accent: '#F5D26B', btn: '#F5D26B', btnfg: '#0F1535', card: 'rgba(15,21,53,.55)' },
  'lilac-dream': { bg: '#EBDFFB', bg2: '#F8F3FF', ink: '#3B2A66', accent: '#A58AE6', btn: '#5B3FB0', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.72)' },
  'rose-ribbon': { bg: '#FFE3E5', bg2: '#FFF6F6', ink: '#5A1E2B', accent: '#D6455D', btn: '#A52A41', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.8)' },
  'ocean-breeze': { bg: '#D5F0F8', bg2: '#F0FBFE', ink: '#0F3A52', accent: '#1E9AC0', btn: '#0B6E8E', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.75)' },
  'vintage-letter': { bg: '#EBDDBF', bg2: '#F8F0DE', ink: '#3E2C1A', accent: '#8B2E2E', btn: '#6E2020', btnfg: '#FFFFFF', card: 'rgba(255,252,243,.88)' },
  'confetti-joy': { bg: '#FFF1C9', bg2: '#FFFBEF', ink: '#2B2350', accent: '#FF6B8A', btn: '#4F46E5', btnfg: '#FFFFFF', card: 'rgba(255,255,255,.82)' },
};

// Each effect: css (keyframes + layer styles), html (extra markup), js (runs unless reduced motion). Transform/opacity only.
const effects = {
  'sky-veil': {
    css: `.h{position:absolute;bottom:-30px;left:var(--x);width:14px;height:14px;background:var(--accent);opacity:0;animation:rise var(--d) linear var(--w) infinite;will-change:transform,opacity}
.h:before,.h:after{content:"";position:absolute;width:14px;height:14px;border-radius:50%;background:var(--accent)}
.h:before{left:-7px}.h:after{top:-7px}
@keyframes rise{0%{opacity:0;transform:translate3d(0,0,0) rotate(45deg) scale(var(--s))}15%{opacity:.7}100%{opacity:0;transform:translate3d(var(--dx),-115vh,0) rotate(45deg) scale(var(--s))}}
.env{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:linear-gradient(160deg,var(--bg),var(--bg2));cursor:pointer;transition:opacity .9s ease .5s}
.env.open{opacity:0;pointer-events:none}
.env .paper{position:relative;width:min(70vw,300px);aspect-ratio:3/2;background:var(--accent);border-radius:6px;box-shadow:0 14px 36px rgba(30,42,90,.25);perspective:600px}
.env .flap{position:absolute;left:0;right:0;top:0;height:60%;background:#5B49D8;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transition:transform .7s ease}
.env.open .flap{transform:rotateX(180deg)}
.env .seal{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;color:var(--btn);display:grid;place-items:center;font:700 16px ${SERIF};transition:opacity .4s}
.env.open .seal{opacity:0}
.env small{position:absolute;bottom:-34px;left:0;right:0;text-align:center;color:var(--ink);font:600 13px ${SANS}}`,
    html: `<div class="env" id="env" role="button" tabindex="0" aria-label="Mở thiệp"><div class="paper"><div class="flap"></div><div class="seal">M&amp;G</div><small>Chạm để mở thiệp</small></div></div>`,
    js: `for(var i=0;i<16;i++){var h=document.createElement('span');h.className='h';h.style.cssText='--x:'+(r()*96+2)+'%;--d:'+(9+r()*8)+'s;--w:-'+(r()*14)+'s;--s:'+(.5+r()*.9)+';--dx:'+((r()-.5)*80)+'px';fx.appendChild(h)}
var env=document.getElementById('env');function open(){env.classList.add('open')}env.addEventListener('click',open);env.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')open()});setTimeout(open,3200)`,
  },
  'blush-pearl': {
    css: `.p{position:absolute;top:-30px;left:var(--x);width:14px;height:18px;background:var(--accent);border-radius:150% 0 150% 0;opacity:0;animation:fall var(--d) linear var(--w) infinite;will-change:transform,opacity}
@keyframes fall{0%{opacity:0;transform:translate3d(0,0,0) rotate(0) scale(var(--s))}10%{opacity:.75}100%{opacity:0;transform:translate3d(var(--dx),115vh,0) rotate(540deg) scale(var(--s))}}`,
    html: '',
    js: `for(var i=0;i<24;i++){var p=document.createElement('span');p.className='p';p.style.cssText='--x:'+(r()*100)+'%;--d:'+(8+r()*8)+'s;--w:-'+(r()*14)+'s;--s:'+(.6+r()*.9)+';--dx:'+((r()-.5)*160)+'px';fx.appendChild(p)}`,
  },
  'golden-hour': {
    css: `.s{position:absolute;left:var(--x);top:var(--y);width:12px;height:12px;background:var(--accent);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:0;animation:tw var(--d) ease-in-out var(--w) infinite;will-change:transform,opacity}
@keyframes tw{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(var(--s)) rotate(90deg)}}`,
    html: '',
    js: `for(var i=0;i<34;i++){var s=document.createElement('span');s.className='s';s.style.cssText='--x:'+(r()*98)+'%;--y:'+(r()*98)+'%;--d:'+(2+r()*3)+'s;--w:-'+(r()*5)+'s;--s:'+(.6+r()*1.6);fx.appendChild(s)}`,
  },
  'sage-garden': {
    css: `.l{position:absolute;left:var(--x);top:-30px;width:16px;height:24px;background:var(--accent);border-radius:0 100% 0 100%;opacity:0;animation:leaf var(--d) ease-in-out var(--w) infinite;will-change:transform,opacity}
@keyframes leaf{0%{opacity:0;transform:translate3d(0,0,0) rotate(-20deg) scale(var(--s))}10%{opacity:.7}50%{transform:translate3d(var(--dx),55vh,0) rotate(40deg) scale(var(--s))}100%{opacity:0;transform:translate3d(calc(var(--dx) * -1),115vh,0) rotate(-30deg) scale(var(--s))}}`,
    html: '',
    js: `for(var i=0;i<18;i++){var l=document.createElement('span');l.className='l';l.style.cssText='--x:'+(r()*100)+'%;--d:'+(10+r()*8)+'s;--w:-'+(r()*16)+'s;--s:'+(.6+r()*.9)+';--dx:'+(20+r()*60)+'px';fx.appendChild(l)}`,
  },
  'midnight-stars': {
    css: `.t{position:absolute;left:var(--x);top:var(--y);width:3px;height:3px;border-radius:50%;background:#fff;opacity:.2;animation:twk var(--d) ease-in-out var(--w) infinite;will-change:opacity}
@keyframes twk{0%,100%{opacity:.15}50%{opacity:1}}
.shoot{position:absolute;top:8%;left:70%;width:110px;height:2px;background:linear-gradient(90deg,#fff,transparent);opacity:0;transform:rotate(-30deg);animation:shoot 7s ease-in 2s infinite;will-change:transform,opacity}
@keyframes shoot{0%{opacity:0;transform:translate3d(0,0,0) rotate(-30deg)}4%{opacity:1}14%,100%{opacity:0;transform:translate3d(-320px,185px,0) rotate(-30deg)}}`,
    html: '',
    js: `for(var i=0;i<46;i++){var t=document.createElement('span');t.className='t';t.style.cssText='--x:'+(r()*100)+'%;--y:'+(r()*100)+'%;--d:'+(2+r()*4)+'s;--w:-'+(r()*6)+'s';fx.appendChild(t)}var sh=document.createElement('span');sh.className='shoot';fx.appendChild(sh)`,
  },
  'lilac-dream': {
    css: `.b{position:absolute;left:var(--x);top:var(--y);width:var(--z);height:var(--z);border-radius:50%;background:radial-gradient(circle,var(--accent) 0,transparent 68%);opacity:0;animation:bok var(--d) ease-in-out var(--w) infinite;will-change:transform,opacity}
@keyframes bok{0%,100%{opacity:.15;transform:translate3d(0,0,0) scale(.9)}50%{opacity:.6;transform:translate3d(var(--dx),-30px,0) scale(1.15)}}`,
    html: '',
    js: `for(var i=0;i<12;i++){var b=document.createElement('span');b.className='b';b.style.cssText='--x:'+(r()*90)+'%;--y:'+(r()*90)+'%;--z:'+(60+r()*120)+'px;--d:'+(6+r()*6)+'s;--w:-'+(r()*10)+'s;--dx:'+((r()-.5)*60)+'px';fx.appendChild(b)}`,
  },
  'rose-ribbon': {
    css: `.rb{position:absolute;left:0;right:0;height:14px;background:linear-gradient(90deg,var(--btn),var(--accent));transform-origin:left;transform:scaleX(0);animation:draw 2.4s cubic-bezier(.6,0,.2,1) .3s forwards;will-change:transform}
.rb.a{top:12%}.rb.b{bottom:12%;transform-origin:right;animation-delay:.9s}
.knot{position:absolute;left:50%;top:calc(12% - 20px);width:50px;height:50px;margin-left:-25px;opacity:0;animation:pop .8s ease 2.4s forwards}
.knot:before,.knot:after{content:"";position:absolute;top:8px;width:26px;height:34px;background:var(--accent);border-radius:60% 40% 60% 40%}
.knot:before{left:-6px;transform:rotate(-24deg)}.knot:after{right:-6px;transform:rotate(24deg) scaleX(-1)}
@keyframes draw{to{transform:scaleX(1)}}
@keyframes pop{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}`,
    html: `<div class="fx" aria-hidden="true"><i class="rb a"></i><i class="rb b"></i><i class="knot"></i></div>`,
    js: '',
  },
  'ocean-breeze': {
    css: `.wv{position:absolute;left:0;bottom:0;width:200%;height:90px;opacity:.55;animation:wave var(--d) linear infinite;will-change:transform}
.wv.two{bottom:-10px;opacity:.35;animation-direction:reverse}
.wv svg{display:block;width:100%;height:100%}
@keyframes wave{to{transform:translate3d(-50%,0,0)}}`,
    html: `<div class="fx" aria-hidden="true"><div class="wv" style="--d:14s"><svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path fill="#1E9AC0" d="M0 45 Q150 0 300 45 T600 45 T900 45 T1200 45 V90 H0Z"/></svg></div><div class="wv two" style="--d:20s"><svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path fill="#0B6E8E" d="M0 50 Q150 10 300 50 T600 50 T900 50 T1200 50 V90 H0Z"/></svg></div></div>`,
    js: '',
  },
  'vintage-letter': {
    css: `.stamp{position:absolute;right:8%;bottom:9%;width:74px;height:74px;border-radius:50%;background:var(--accent);color:#F8F0DE;display:grid;place-items:center;font:700 20px ${SERIF};box-shadow:inset 0 0 0 4px rgba(255,255,255,.25);opacity:0;transform:scale(2.2) rotate(-14deg);animation:stamp .7s cubic-bezier(.2,.8,.2,1) 2.6s forwards;will-change:transform,opacity}
@keyframes stamp{to{opacity:.92;transform:scale(1) rotate(-10deg)}}
.tw span{opacity:0}.tw span.on{opacity:1}`,
    html: `<div class="fx" aria-hidden="true"><div class="stamp">M&amp;G</div></div>`,
    js: `var tw=document.querySelector('.tw');if(tw){var txt=tw.textContent;tw.textContent='';var sp=[];for(var i=0;i<txt.length;i++){var s=document.createElement('span');s.textContent=txt.charAt(i);tw.appendChild(s);sp.push(s)}var k=0;var iv=setInterval(function(){if(k>=sp.length){clearInterval(iv);return}sp[k++].className='on'},55)}`,
  },
  'confetti-joy': {
    css: `.cf{position:absolute;left:50%;bottom:30%;width:8px;height:14px;background:var(--c);opacity:0;animation:burst 3.6s ease-out var(--w) infinite;will-change:transform,opacity}
@keyframes burst{0%{opacity:0;transform:translate3d(0,0,0) rotate(0)}6%{opacity:1}35%{opacity:1;transform:translate3d(calc(var(--tx) * .7),var(--ty),0) rotate(calc(var(--r) * .5))}100%{opacity:0;transform:translate3d(var(--tx),var(--fy),0) rotate(var(--r))}}`,
    html: '',
    js: `var cs=['#FF6B8A','#FFC93C','#4F46E5','#22D3EE','#7BD389'];for(var i=0;i<40;i++){var c=document.createElement('span');c.className='cf';c.style.cssText='--c:'+cs[i%5]+';--tx:'+((r()-.5)*(W*1.1))+'px;--ty:'+(60+r()*H*.6)+'px;--r:'+(r()*720)+'deg;--w:'+(r()*.5)+'s';fx.appendChild(c)}`,
  },
};

function document_(slug, mode) {
  const p = palettes[slug];
  const e = effects[slug];
  const portrait = mode === 'portrait';
  const w = portrait ? 360 : 1280;
  const h = portrait ? 640 : 720;
  const message = slug === 'vintage-letter' ? `<p class="msg tw">Gửi bạn một lá thư nhỏ: hãy đến chung vui cùng chúng mình.</p>` : `<p class="msg">Sự hiện diện của bạn là niềm vui lớn nhất của chúng mình.</p>`;
  const fxLayer = e.html.includes('class="fx"') ? '' : `<div class="fx" id="fx" aria-hidden="true"></div>`;
  const css = `*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden}
:root{--bg:${p.bg};--bg2:${p.bg2};--ink:${p.ink};--accent:${p.accent};--btn:${p.btn};--btnfg:${p.btnfg}}
body{position:relative;background:linear-gradient(165deg,var(--bg),var(--bg2));color:var(--ink);font-family:${SANS};display:grid;place-items:center}
.fx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.card{position:relative;z-index:2;text-align:center;background:${p.card};border-radius:22px;padding:${portrait ? '34px 24px' : '44px 64px'};width:${portrait ? '88%' : '560px'};box-shadow:0 18px 50px rgba(0,0,0,.12)}
.demo{display:inline-block;margin-bottom:12px;padding:3px 12px;border:1px solid currentColor;border-radius:999px;font:600 12px ${SANS};letter-spacing:.06em;text-transform:uppercase}
.eyebrow{margin:0 0 8px;font:600 ${portrait ? 13 : 15}px ${SANS};letter-spacing:.18em;text-transform:uppercase}
h1{margin:0;font:700 ${portrait ? 40 : 60}px/1.1 ${SERIF};font-style:italic}
h1 .amp{display:block;font:400 ${portrait ? 22 : 28}px ${SERIF};opacity:.8;margin:4px 0}
.date{margin:16px 0 4px;font:700 ${portrait ? 18 : 22}px ${SERIF}}
.place{margin:0 0 14px;font:400 ${portrait ? 14 : 16}px ${SANS}}
.msg{margin:0 0 18px;font:italic 400 ${portrait ? 15 : 17}px/1.5 ${SERIF};min-height:3em}
button.rsvp{border:0;border-radius:999px;padding:11px 26px;background:var(--btn);color:var(--btnfg);font:700 14px ${SANS};cursor:pointer}
button.rsvp:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
${e.css}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.fx>*{display:none}.env{display:none}.rb{transform:scaleX(1)}.knot,.stamp{opacity:1;transform:none}.tw span{opacity:1}}`;
  const js = `(function(){var seed=${slug.length * 7919};function r(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
var W=${w},H=${h};var fx=document.getElementById('fx')||document.querySelector('.fx');
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var btn=document.getElementById('rsvp');btn.addEventListener('click',function(){btn.textContent='Cảm ơn bạn! (Mẫu thử)'});
if(!reduce){${e.js}}})();`;
  return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mẫu thử · ${slug}</title>
<style>${css}</style></head>
<body>
${fxLayer}${fxLayer ? '' : e.html}${fxLayer ? e.html : ''}
<main class="card"><span class="demo">Mẫu thử</span><p class="eyebrow">Trân trọng kính mời</p><h1>Minh Anh<span class="amp">&amp;</span>Gia Huy</h1><p class="date">Chủ nhật · 14.03.2027</p><p class="place">Nhà hàng Hoa Sen, Hà Nội</p>${message}<button class="rsvp" id="rsvp" type="button">Xác nhận tham dự</button></main>
<script>${js}</script>
</body></html>
`;
}

for (const entry of manifest) {
  for (const mode of ['portrait', 'landscape']) {
    writeFileSync(join(root, `${entry.slug}.${mode}.html`), document_(entry.slug, mode), 'utf8');
  }
}
writeFileSync(join(root, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`wrote ${manifest.length * 2} templates`);
