// Each visual concept has an original opening experience. No sound or external assets are needed.
const openingConcepts:Record<string,[string,string,string,string]>={
 editorial:['THE LOVE ISSUE','Bản in đặc biệt','Đọc câu chuyện','LOVE'],
 heritage:['HỶ DUYÊN','Trân trọng kính mời','Mở thiệp đỏ','囍'],
 journal:['OUR LITTLE JOURNAL','Gửi bạn một trang nhật ký','Lật trang đầu','♡'],
 cinema:['THE WEDDING PREMIERE','Một bộ phim của hai chúng mình','Bắt đầu bộ phim','▶'],
 modern:['WEDDING / INVITATION','A celebration of two','Mở thiết kế','01'],
 postcard:['PAR AVION · LOVE MAIL','Một bưu thiếp gửi riêng bạn','Mở bưu thiếp','✉'],
 vinyl:['LOVE RECORDS · SIDE A','The wedding album','Phát bản tình ca','♪'],
 passport:['LOVE VISA','Chuyến đi mang tên hạnh phúc','Đóng dấu nhập cảnh','✈'],
 frost:['THE QUIET MOMENT','Một khoảnh khắc, một đời','Chạm mở thiệp','✧'],
 pop:['GOOD NEWS!','Chúng mình cưới rồi!','Bật mí bất ngờ','✳'],
 luxury:['PRIVATE INVITATION','A celebration of love','Mở lời mời','MA'],
 korean:['TOGETHER','Our beautiful day','Mở thiệp','♡'],
 vietnamese:['TRĂM NĂM','Trân trọng kính mời','Khai lễ hỷ','囍'],
};
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function renderOpening(theme:string,bride:string,groom:string,date:string):string{
 const [eyebrow,subtitle,action,symbol]=openingConcepts[theme]??openingConcepts.editorial;
 return `<div class="inv-opening" data-opening="${theme}" role="dialog" aria-modal="true" aria-label="Mở thiệp cưới" hidden><div class="inv-opening-paper"><div class="inv-opening-kicker">${eyebrow}</div><div class="inv-opening-symbol" aria-hidden="true">${symbol}</div><p>${subtitle}</p><h2>${esc(bride)} <span>&amp;</span> ${esc(groom)}</h2><p class="inv-opening-date">${date}</p><button type="button" class="inv-opening-action">${action} <span aria-hidden="true">↗</span></button></div></div>`;
}
export const openingCss=`
.inv-opening[hidden]{display:none!important}.inv-opening{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--ink);overflow:auto;overscroll-behavior:contain}
.inv-opening-paper{width:min(100%,460px);text-align:center;padding:clamp(22px,6vw,50px);border:1px solid currentColor;box-shadow:0 22px 70px #0002;position:relative;isolation:isolate}
.inv-opening h2{font:700 clamp(30px,8vw,52px)/1.09 Georgia,serif;overflow-wrap:anywhere;text-wrap:balance;margin:16px 0}.inv-opening h2 span{font-size:.65em}
.inv-opening-kicker{font:700 11px/1.4 Arial,sans-serif;letter-spacing:.17em;text-transform:uppercase;padding-bottom:14px;border-bottom:1px solid currentColor}
.inv-opening-symbol{font:clamp(70px,20vw,140px)/1 Georgia,serif;margin:22px auto;display:grid;place-items:center;min-height:100px}
.inv-opening-paper p{font-size:14px;line-height:1.5}.inv-opening-date{font:12px monospace!important;letter-spacing:.12em}
.inv-opening-action{background:var(--button);color:var(--buttonText);border:1px solid currentColor;font-weight:700;padding:14px 20px;min-height:48px;margin:12px 0 0;width:auto;max-width:100%;border-radius:4px}.inv-opening-action span{margin-left:10px}
.inv-opening.is-opening{pointer-events:none;animation:inv-open-fade .75s .15s both}.inv-opening.is-opening .inv-opening-paper{animation:inv-open-lift .8s both}
body.inv-opening-active{overflow:hidden}
[data-opening=editorial] .inv-opening-paper{background:#fffdf4;text-align:left;border-width:0 0 2px;transform-origin:left center}[data-opening=editorial] .inv-opening-symbol{font:900 clamp(66px,22vw,110px)/.85 Arial;letter-spacing:-.11em;justify-content:start}[data-opening=editorial].is-opening .inv-opening-paper{animation:inv-open-page .8s both}
[data-opening=heritage]{background:#a61c2b}[data-opening=heritage] .inv-opening-paper{background:#8b1725;border:5px double #e5bf79;color:#ffe4ab}[data-opening=heritage] .inv-opening-paper:before{content:'';position:absolute;inset:0 0 auto;height:46%;background:linear-gradient(140deg,#d04448,#9c1b2a);clip-path:polygon(0 0,100% 0,50% 100%);z-index:-1;transform-origin:top}[data-opening=heritage].is-opening .inv-opening-paper:before{animation:inv-open-flap .7s both}
[data-opening=journal]{background:repeating-linear-gradient(0deg,#e4ead8 0 27px,#ccd5c0 28px,#e4ead8 29px)}[data-opening=journal] .inv-opening-paper{background:#fff8dc;transform:rotate(-2deg);box-shadow:8px 9px #a9bba5}[data-opening=journal].is-opening .inv-opening-paper{animation:inv-open-page .8s both}
[data-opening=cinema]{background:#071219}[data-opening=cinema] .inv-opening-paper{border-block:8px dotted #b3c7d0;background:#132630}[data-opening=cinema] .inv-opening-symbol{font-family:Arial;color:#ff8b77}[data-opening=cinema].is-opening .inv-opening-paper{animation:inv-open-cinema .8s both}
[data-opening=modern] .inv-opening-paper{border:4px solid #171717;text-align:left}[data-opening=modern] .inv-opening-symbol{font:900 130px/.8 Arial;justify-content:start}[data-opening=modern] h2{font-family:Arial,sans-serif;text-transform:uppercase}[data-opening=modern].is-opening .inv-opening-paper{animation:inv-open-slide .8s both}
[data-opening=postcard] .inv-opening-paper{background:#fff6df;border:12px solid transparent;border-image:repeating-linear-gradient(-45deg,#ad4b3d 0 12px,#fff5df 12px 24px,#558891 24px 36px,#fff5df 36px 48px) 12}[data-opening=postcard].is-opening .inv-opening-paper{animation:inv-open-post .8s both}
[data-opening=vinyl] .inv-opening-paper{background:#38294d;border-radius:12px}[data-opening=vinyl] .inv-opening-symbol{border:3px solid #c5b3d4;border-radius:50%;width:125px;height:125px;background:repeating-radial-gradient(circle,#171521 0 5px,#35294b 6px 8px);font-size:70px}[data-opening=vinyl].is-opening .inv-opening-symbol{animation:inv-open-spin .8s both}
[data-opening=passport] .inv-opening-paper{background:#104f4a;border:4px double #e7cc9d}[data-opening=passport] .inv-opening-symbol{border:3px double #e7cc9d;border-radius:50%;width:110px;height:110px;font-size:62px}[data-opening=passport].is-opening .inv-opening-symbol{animation:inv-open-stamp .65s both}
[data-opening=frost]{background:radial-gradient(circle at 40% 30%,#466477,#142d40)}[data-opening=frost] .inv-opening-paper{border-radius:26px;background:#ffffff16;backdrop-filter:blur(12px)}[data-opening=frost].is-opening .inv-opening-paper{animation:inv-open-frost .8s both}
[data-opening=pop]{background:#ffdc27;color:#211d20}[data-opening=pop] .inv-opening-paper{background:#ffabd8;border:4px solid;box-shadow:9px 9px #211d20}[data-opening=pop] .inv-opening-symbol{color:#0062c6;font-family:Arial}[data-opening=pop].is-opening .inv-opening-paper{animation:inv-open-pop .8s both}
[data-opening=luxury] .inv-opening-paper{border:4px double #c8a16d;background:#171e1d;color:#f3e9d2}[data-opening=luxury].is-opening .inv-opening-paper{animation:inv-open-flap .8s both}
[data-opening=korean] .inv-opening-paper{background:#fff;border:1px solid #d7d2c9;color:#3d3a34}[data-opening=korean].is-opening .inv-opening-paper{animation:inv-open-frost .8s both}
[data-opening=vietnamese] .inv-opening-paper{border:4px double #e7bd78;background:#f8e9cf;color:#7e292b}[data-opening=vietnamese].is-opening .inv-opening-paper{animation:inv-open-page .8s both}
@keyframes inv-open-fade{to{opacity:0}}@keyframes inv-open-lift{to{transform:translateY(-24px);opacity:0}}@keyframes inv-open-page{to{transform:perspective(1000px) rotateY(-75deg);opacity:0}}@keyframes inv-open-flap{to{transform:perspective(800px) rotateX(130deg);opacity:0}}@keyframes inv-open-cinema{to{transform:scale(1.15);clip-path:inset(50% 0);opacity:0}}@keyframes inv-open-slide{to{transform:translateX(-100%);opacity:0}}@keyframes inv-open-post{to{transform:rotate(-12deg) translate(70%,-75%);opacity:0}}@keyframes inv-open-spin{to{transform:rotate(360deg)}}@keyframes inv-open-stamp{0%{transform:scale(1.8);opacity:0}55%{transform:scale(.88)}100%{transform:scale(1)}}@keyframes inv-open-frost{to{transform:scale(1.12);filter:blur(18px);opacity:0}}@keyframes inv-open-pop{40%{transform:scale(1.07) rotate(-3deg)}100%{transform:scale(.85) rotate(8deg);opacity:0}}
@media(prefers-reduced-motion:reduce){.inv-opening,.inv-opening *{animation:none!important;transition:none!important}}
`;
export const openingScript=`(()=>{const overlay=document.querySelector('.inv-opening');if(!overlay)return;const main=document.querySelector('main');const btn=overlay.querySelector('button');overlay.hidden=false;document.body.classList.add('inv-opening-active');if(main)main.inert=true;btn.focus();let opened=false;function open(){if(opened)return;opened=true;overlay.classList.add('is-opening');const finish=()=>{overlay.hidden=true;document.body.classList.remove('inv-opening-active');if(main)main.inert=false;document.querySelector('.cover .go')?.focus({preventScroll:true});};if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else setTimeout(finish,950)}btn.addEventListener('click',open);overlay.addEventListener('keydown',e=>{if(e.key==='Escape')open();if(e.key==='Tab'){e.preventDefault();btn.focus()}})})();`;
