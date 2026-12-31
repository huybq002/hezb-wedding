// Art direction lives in the renderer so existing stored templates and customer photos stay intact.
const chapterTitles: Record<string, [string, string, string, string, string]> = {
  editorial: ['Ảnh bìa', 'The first look', 'Một góc rất riêng', 'Ở cạnh nhau', 'The final spread'],
  heritage: ['Hỷ ảnh', 'Duyên gặp gỡ', 'Trăm năm tình thắm', 'Tay nắm tay', 'Hạnh phúc viên mãn'],
  journal: ['Trang đầu tiên', 'Những điều nhỏ xinh', 'Ngày nắng của đôi ta', 'Ký ức dịu dàng', 'Trang để nhớ'],
  cinema: ['Opening scene', 'Act I · Gặp gỡ', 'Act II · Yêu thương', 'Act III · Bên nhau', 'Closing credits'],
  modern: ['The portrait', 'Study I · Form', 'Study II · Light', 'Study III · Together', 'The collection'],
  postcard: ['Bưu thiếp mở đầu', 'Gửi từ nơi yêu thương', 'Một ngày cùng nhau', 'Về phía mặt trời', 'From us, with love'],
  vinyl: ['Album cover', 'Side A · Track 01–03', 'Side A · Encore', 'Side B · Track 01–03', 'Bonus tracks'],
  passport: ['Điểm khởi hành', 'Destination 01 · Together', 'Destination 02 · Love', 'Destination 03 · Forever', 'Souvenirs'],
  frost: ['Ánh sáng đầu tiên', 'Trong veo', 'Một khoảnh khắc', 'Dịu dàng bên nhau', 'Lưu giữ mãi'],
  luxury: ['Cover story','The first look','A private moment','The fine details','Final portrait'],
  korean: ['Một ngày dịu dàng','Ánh sáng trắng','Bên cạnh nhau','Những điều nhỏ bé','Khép lại'],
  vietnamese: ['Trăm năm','Duyên lành','Hỷ phục','Hai ta','Viên mãn'],
  pop: ['The big reveal!', 'Hey, love!', 'Better together', 'Party of two', 'Happy ending!'],
};
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function renderAlbumChapters(theme:string, urls:string[], demo:boolean):string {
  const titles=chapterTitles[theme] ?? chapterTitles.editorial;
  // Group the complete sequence into spreads; no crop, duplication or omitted pictures.
  const groups:string[]=[];
  for(let start=0;start<urls.length;start+=3){
    const chapter=Math.floor(start/3);
    const title=titles[chapter%titles.length];
    const shots=urls.slice(start,start+3).map((url,j)=>{
      const n=start+j+1;
      return `<button class="inv-shot" type="button" aria-label="Mở ảnh cưới ${n}"><img loading="lazy" decoding="async" src="${esc(url)}" alt="${demo?'Ảnh cưới minh họa':'Ảnh cưới'} ${n}"><span class="inv-shot-caption"><span>${String(n).padStart(2,'0')}</span><span class="inv-icon inv-icon-expand" aria-hidden="true"></span></span></button>`;
    }).join('');
    const railControls = theme === 'cinema' && urls.length - start > 1
      ? `<div class="inv-film-controls" role="group" aria-label="Điều khiển dải ảnh"><button type="button" aria-label="Ảnh trước" aria-controls="inv-film-${chapter}" data-inv-film-step="-1"><span class="inv-icon inv-icon-prev" aria-hidden="true"></span></button><output>1 / ${Math.min(3, urls.length - start)}</output><button type="button" aria-label="Ảnh tiếp theo" aria-controls="inv-film-${chapter}" data-inv-film-step="1"><span class="inv-icon inv-icon-next" aria-hidden="true"></span></button></div>`
      : '';
    groups.push(`<div class="inv-album-chapter" data-chapter="${chapter+1}"><div class="inv-chapter-title"><h3>${esc(title)}</h3><small>${String(start+1).padStart(2,'0')}–${String(Math.min(start+3,urls.length)).padStart(2,'0')}</small></div><div class="inv-chapter-photos" id="inv-film-${chapter}">${shots}</div>${railControls}</div>`);
  }
  return groups.join('');
}

export const designerCss=`
/* Shared safety rules: generous insets, long Vietnamese names, no hidden overflow. */
.cover{gap:clamp(12px,2.3vw,24px);justify-content:center;padding:clamp(20px,4vw,48px)}
.cover>*{min-width:0}.cover h1{overflow-wrap:anywhere;line-height:1.05;max-width:100%;padding-block:.04em .09em;text-wrap:balance}
.cover .go{min-height:44px;white-space:normal;max-width:100%;line-height:1.3}
.cover [data-template-cover]:not(.film-image):not(.frost-image){object-fit:contain;background:#0000000b}
.cover .masthead,.cover .redbar,.cover .record-top,.cover .post-header,.cover .passport-top,.cover .pop-top{gap:12px;flex-wrap:wrap}
.cover p,.cover strong,.cover span,.event,.schedule,.inv-extra{overflow-wrap:anywhere}
.cover .feature-photo,.cover .inkphoto,.cover .paper-photo,.cover .swiss-image,.cover .stamp-pic,.cover .id-photo,.cover .pop-photo{flex-shrink:0;min-height:0}
.cover .feature-photo{height:clamp(260px,49svh,560px);flex:0 0 auto;max-height:none}
.magazine{height:auto;min-height:100svh;gap:12px}.magazine .giant{line-height:.85;letter-spacing:-.09em;font-size:clamp(62px,21vw,155px)}
.magazine .headline{grid-template-columns:minmax(0,1fr);gap:8px;align-items:start}.magazine .headline h1{font-size:clamp(36px,10vw,60px);line-height:1.05}.magazine .headline>div{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left}.magazine .caption{position:static;padding:5px 0;font-size:10px}.magazine .feature-photo:has(.caption){height:auto;max-height:none}.magazine .feature-photo img{height:clamp(240px,42svh,540px)}
/* Red silk frame: the photograph is rectangular and motifs stay behind it. */
.redpop .inkphoto{width:100%;height:clamp(280px,48svh,520px);margin:0;border:3px double #ffdd9f;border-radius:12px;box-shadow:5px 5px #631121;background:#781522;position:relative;z-index:1}.redpop .inkphoto img{object-fit:contain;object-position:center}
.redpop .happiness{opacity:.28;top:4%;left:0}.redpop .redcopy{padding:20px 18px;box-shadow:4px 4px #6c1326}.redpop .redcopy h1{font-size:clamp(32px,9vw,60px);max-width:100%;line-height:1.04}.redpop .redcopy .seal{position:static;float:right;margin:0 0 8px 10px;width:38px;height:38px;font-size:18px}.redpop .redcopy p{line-height:1.5}
.notebook .paper-photo{width:94%;height:clamp(235px,40svh,450px);margin:6px auto 0;transform:rotate(-2deg);padding:8px 8px 26px}.notebook .paper-note{margin:4px 2px 0;padding:20px 16px;transform:rotate(1deg)}.notebook .paper-note h1{font-size:clamp(40px,10vw,62px);line-height:1.03}
.movie,.frost{justify-content:space-between}.film-copy{max-width:min(100%,650px)}.film-copy h1{font-size:clamp(35px,12vw,78px);line-height:1.03}.movie::after{background:linear-gradient(180deg,#0711188c,transparent 22%,transparent 45%,#071118d9 72%,#071118 100%)}.film-top,.film-bottom{gap:10px;flex-wrap:wrap}
.swiss .swiss-title{grid-template-columns:minmax(0,1fr) 15px;gap:10px}.swiss .swiss-title h1{font-size:clamp(38px,12vw,80px);letter-spacing:-.055em;line-height:1.01}.swiss .swiss-image{height:clamp(220px,39svh,530px);background:#ddd}.swiss .swiss-bottom{gap:10px;flex-wrap:wrap}
.post .stamp-pic{height:clamp(210px,38svh,420px);width:100%;transform:rotate(1deg);border-width:6px}.post .stamp-pic span{position:static;display:block;text-align:right;transform:none;padding:4px}.post .stamp-pic img{height:calc(100% - 36px)}.post .post-copy{padding:18px;transform:none}.post .post-copy h1{font-size:clamp(36px,10vw,64px);line-height:1.04}.post .postmark{margin:0}
.record .record-disc{width:min(78vw,310px);height:min(78vw,310px);flex-shrink:0}.record .record-core{width:66%;height:66%;border-radius:8px;border-width:4px;box-shadow:0 4px 15px #0007}.record .album-copy h1{font-size:clamp(36px,10vw,72px);line-height:1.04}.record .album-copy p{line-height:1.5}
.passport .id-photo{width:min(100%,300px);height:clamp(190px,32svh,350px)}.passport .passport-globe{width:45px;height:45px;font-size:24px;flex-shrink:0}.passport h1{font-size:clamp(31px,9vw,60px)}.passport .passport-code{font-size:10px;line-height:1.5;word-break:break-all}.passport .passport-date{gap:10px}
.frost .glass{padding:24px 18px;backdrop-filter:blur(8px);background:#142f47c4}.frost .glass h1{font-size:clamp(40px,11vw,72px);line-height:1.05}.frost::after{background:linear-gradient(180deg,#0d293960,transparent 22%,transparent 52%,#0b253d9e 80%,#0b253dde)}
.pop .pop-title{font-size:clamp(38px,12vw,80px);line-height:.91;transform:none;letter-spacing:-.07em}.pop .pop-photo{height:clamp(200px,34svh,390px);transform:none;overflow:visible;margin-right:5px}.pop .pop-photo img{border-radius:13px}.pop .pop-sticker{top:auto;bottom:-9px;right:-7px;padding:8px;transform:rotate(9deg);font-size:12px}.pop .pop-bottom{align-items:center;gap:12px}.pop .pop-bottom h1{font-size:clamp(26px,7.6vw,46px);line-height:1.05;flex:1}
/* In-page sections: avoid empty columns after removing the legacy wish form. */
#details{max-width:1100px;margin-inline:auto;padding:clamp(24px,5vw,60px) clamp(16px,4.5vw,60px)}
#details :is(.event,.note,.letter,.lined,.boarding,.visa,.pop-block,.frost-card){overflow-wrap:anywhere}
#details :is(.event,.note,.letter,.lined,.boarding,.visa,.pop-block,.frost-card) h2{line-height:1.1}
#details .photo-zoom{height:auto;max-height:520px;aspect-ratio:auto;background:#0000000b}
#details .photo-zoom img{height:auto;max-height:520px;width:100%;object-fit:contain}
#details .schedule li{grid-template-columns:minmax(54px,auto) minmax(0,1fr);gap:12px}
#details .countdown b{font-size:clamp(20px,5vw,35px);overflow-wrap:normal}
#details .answer:empty{display:none}#details .rsvp{padding-block:22px}#details .red-title{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}#details .red-title>span{font-size:clamp(58px,20vw,100px)}
#details .grid-header{gap:16px;grid-template-columns:minmax(0,1fr)}#details .grid-header h2{font-size:clamp(56px,15vw,110px);line-height:.92}
#details .type-date{font-size:clamp(64px,18vw,105px)}#details .chapter h2{line-height:1.02;font-size:clamp(30px,8vw,52px)}
#details .ceremony{padding:clamp(12px,4vw,28px)}
/* Every album is a collection of three-frame spreads, not equal-sized thumbnails. */
.inv-extra{padding:clamp(28px,5vw,60px) clamp(16px,5vw,52px);overflow:visible;scroll-margin-top:15px}
.inv-extra h2{font-size:clamp(31px,7vw,54px);line-height:1.12;margin:10px 0 14px;text-wrap:balance}.inv-extra h3{line-height:1.3}
.inv-extra p{line-height:1.65}.inv-extra .inv-extras-title{border-color:color-mix(in srgb,currentColor 35%,transparent);padding-bottom:16px;margin-bottom:18px}
.inv-extra-nav{padding:14px clamp(16px,4vw,40px);margin:0 auto;max-width:1100px;gap:8px;justify-content:center}.inv-extra-nav button{border-radius:3px;line-height:1.3;padding:10px 12px}.inv-season-choice{padding:0;margin:18px 0;justify-content:flex-start}
.inv-extra-grid,.inv-album-filmstrip .inv-extra-grid,.inv-album-contact .inv-extra-grid{display:grid;grid-template-columns:minmax(0,1fr);background:none;border:0;padding:0;gap:clamp(24px,5vw,44px);overflow:visible;margin:24px 0}
.inv-album-chapter{min-width:0}.inv-chapter-title{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 12px;border-bottom:1px solid color-mix(in srgb,currentColor 35%,transparent);padding-bottom:8px}.inv-chapter-title h3{font-size:clamp(17px,4vw,26px);margin:0;overflow-wrap:anywhere}.inv-chapter-title small{font:11px monospace;white-space:nowrap}
.inv-chapter-photos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}.inv-chapter-photos .inv-shot{width:100%;min-width:0;height:auto;aspect-ratio:auto!important;grid-column:auto!important;transform:none!important;filter:none;border:0;border-radius:0;box-shadow:none;background:transparent;overflow:hidden;display:block;padding:0}
.inv-chapter-photos .inv-shot:first-child{grid-column:1/-1!important}
.inv-chapter-photos .inv-shot img{display:block;width:100%;height:auto;max-height:700px;object-fit:contain;object-position:center;background:transparent;transition:none}
.inv-chapter-photos .inv-shot:hover img{transform:none}.inv-chapter-photos .inv-shot:focus-visible{outline-offset:4px}
.inv-chapter-photos .inv-shot .inv-shot-caption{position:static;display:flex;justify-content:space-between;gap:5px;background:transparent;color:inherit;padding:6px 0;font:11px/1.3 monospace}.inv-chapter-photos .inv-shot .inv-shot-caption span{position:static;background:transparent;color:inherit;padding:0}
/* Fashion editorial / asymmetrical feature spread. */
.inv-album-spread .inv-chapter-title h3{font-family:Cormorant,Georgia,serif;font-weight:400;font-size:clamp(26px,6vw,38px)}
.inv-album-spread .inv-chapter-photos{gap:8px}.inv-album-spread .inv-shot{border-bottom:1px solid #aa9e87}
/* Heritage / gold mount, alternating composition, no arches to clip faces. */
.inv-album-diptych .inv-album-chapter{background:#7b1423;padding:clamp(10px,3vw,24px);border:1px solid #edc274}
.inv-album-diptych .inv-chapter-photos .inv-shot{border:3px double #efc374;padding:4px;background:#8f1827}.inv-album-diptych .inv-shot-caption{padding-inline:4px!important}
/* Journal / scrapbook mounts with caption space, no overlapping photos. */
.inv-album-polaroids .inv-album-chapter{background:repeating-linear-gradient(0deg,#edf0df 0 27px,#c5d2bd 28px,#edf0df 29px);padding:12px;color:#314730}
.inv-album-polaroids .inv-chapter-photos .inv-shot{background:#fff9e7;padding:7px;box-shadow:2px 4px 0 #83987960}.inv-album-polaroids .inv-chapter-photos .inv-shot:nth-child(2){margin-top:10px}
.inv-album-polaroids .inv-chapter-title h3{font:italic 26px Cormorant,Georgia,serif}
/* Cinema / a film reel chapter, with perforations outside the image. */
.inv-album-filmstrip .inv-chapter-title{font-family:monospace}.inv-album-filmstrip .inv-chapter-photos{padding:12px 0;border-block:7px dotted #a7c1c9;gap:9px}.inv-album-filmstrip .inv-chapter-photos .inv-shot{background:#152b34;padding:6px}
.inv-album-filmstrip .inv-chapter-photos .inv-shot:first-child{max-width:660px;justify-self:center}
/* Swiss contact sheet / strict black dividers; original photo colours retained. */
.inv-album-contact .inv-chapter-photos{padding:4px;background:#141414;gap:4px}.inv-album-contact .inv-chapter-photos .inv-shot{background:#f2f1ed;padding:4px}.inv-album-contact .inv-chapter-title h3{font-weight:900;text-transform:uppercase;letter-spacing:-.03em}
/* Postcard / postage edge and handwritten note underneath. */
.inv-album-postcards .inv-album-chapter{border:1px solid #ad8865;padding:12px;background:#fff4dd}.inv-album-postcards .inv-chapter-photos .inv-shot{background:#fffdf2;padding:6px;border:3px dotted #c4a586}.inv-album-postcards .inv-chapter-title h3{font:italic 28px Cormorant,Georgia,serif}
.inv-album-postcards .inv-chapter-photos .inv-shot:first-child{max-width:560px;justify-self:center}
/* Vinyl / square sleeves, track list; round grooves remain in cover decoration only. */
.inv-album-sleeves .inv-album-chapter{background:#241b38;padding:12px;border:1px solid #c5b3d4}.inv-album-sleeves .inv-chapter-title{font-family:monospace}.inv-album-sleeves .inv-chapter-photos .inv-shot{background:#49345e;padding:8px}.inv-album-sleeves .inv-chapter-photos .inv-shot:first-child{border:4px double #e2c8e6}
/* Passport / two pages and a destination stamp, neatly outside photos. */
.inv-album-visa .inv-album-chapter{padding:14px;background:#eaf0db;color:#174e49;border-radius:8px;border:2px solid #baa778}
.inv-album-visa .inv-chapter-title{border-bottom:2px dashed #bbaa80}.inv-album-visa .inv-chapter-photos .inv-shot{border:1px dashed #72988c;padding:5px;background:#fffdf2}
/* Frost / cool glass mats, no low contrast text over pictures. */
.inv-album-glassgrid .inv-album-chapter{padding:12px;background:#294453;border:1px solid #b7ddeb70;border-radius:18px}.inv-album-glassgrid .inv-chapter-photos .inv-shot{border:1px solid #dceeff70;border-radius:12px;padding:6px;background:#102a3970}.inv-album-glassgrid .inv-chapter-photos .inv-shot img{border-radius:7px}
/* Pop / graphic comic panels with colour only in the margins. */
.inv-album-popgrid .inv-album-chapter{padding:12px;background:#ffdf30;border:3px solid #231f21;box-shadow:4px 4px #231f21;margin-right:4px}.inv-album-popgrid .inv-chapter-photos .inv-shot{border:2px solid #231f21;padding:5px;background:#fff}.inv-album-popgrid .inv-chapter-photos .inv-shot:nth-child(2){background:#ffaad8}.inv-album-popgrid .inv-chapter-photos .inv-shot:nth-child(3){background:#b8e835}
.inv-family,.inv-venue,.inv-milestone,.inv-wish{padding:clamp(14px,3vw,24px);border-color:color-mix(in srgb,currentColor 50%,transparent);line-height:1.5}
.inv-families,.inv-locations{gap:12px}.inv-family strong,.inv-venue strong{line-height:1.35;font-size:clamp(17px,4vw,21px)}
.inv-venue p,.inv-family p{margin:8px 0}.inv-venue .inv-qr-empty{width:auto;aspect-ratio:auto;min-height:76px;padding:12px;display:flex;align-items:center;justify-content:center;gap:9px;margin:12px 0;background:transparent;color:inherit;border:1px dashed currentColor;font-size:19px}.inv-venue .inv-qr-empty small{font-size:12px}.inv-form{gap:14px;max-width:none}.inv-form input,.inv-form textarea{font-size:16px}.inv-form input::placeholder,.inv-form textarea::placeholder{color:var(--ink);opacity:.65}.inv-form .inv-consent span{min-width:0}.inv-status:empty{display:none}.inv-wishes{max-width:none}.inv-thanks{padding-block:clamp(35px,6vw,70px);border-top:1px solid color-mix(in srgb,currentColor 30%,transparent)}.inv-thanks strong{line-height:1.15;overflow-wrap:anywhere}
@media(min-width:700px){
 .cover{min-height:min(100svh,850px);padding:clamp(28px,5vw,64px);gap:24px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .magazine .giant{font-size:clamp(100px,17vw,220px)}.magazine .feature-photo:has(.caption){align-self:center}.magazine .feature-photo img{height:min(68svh,650px)}.magazine .headline h1{font-size:clamp(45px,6vw,82px)}
 .redpop .inkphoto{height:min(74svh,760px)}.redpop .redcopy h1{font-size:clamp(44px,6vw,86px)}
 .notebook .paper-photo{height:min(66svh,620px);width:100%}.notebook .paper-note{margin:0;padding:30px}.notebook .paper-note h1{font-size:clamp(46px,7vw,85px)}
 .movie .film-copy{align-self:flex-end;max-width:55%}.movie::after{background:linear-gradient(90deg,transparent 20%,#07111833 43%,#071118d9 80%,#071118ef)}
 .swiss .swiss-title h1{font-size:clamp(55px,8vw,120px)}.swiss .swiss-image{height:min(73svh,680px)}
 .post .stamp-pic{height:min(65svh,580px)}.post .post-copy h1{font-size:clamp(44px,7vw,90px)}
 .record .record-disc{width:min(39vw,510px);height:min(39vw,510px)}.record .album-copy h1{font-size:clamp(48px,6vw,80px)}
 .passport .id-photo{width:100%;height:min(60svh,600px);max-height:none}.passport h1{font-size:clamp(42px,6vw,72px)}
 .frost .glass{width:min(46%,530px);padding:32px}.frost .glass h1{font-size:clamp(44px,6vw,82px)}
 .pop .pop-title{font-size:clamp(70px,10vw,130px)}.pop .pop-photo{height:min(70svh,600px)}.pop .pop-bottom h1{font-size:clamp(38px,5vw,60px)}
 #details .grid-header{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 #details .redwish,#details .record-rsvp,#details .editorial-rsvp{grid-template-columns:minmax(0,1fr)}#details .chapter{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
 .inv-chapter-photos{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
 .inv-chapter-photos .inv-shot:first-child{grid-column:span 2!important;grid-row:span 2}
 .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:first-child{grid-column:2/4!important;grid-row:1/3}
 .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:nth-child(2){grid-column:1!important;grid-row:1}
 .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:nth-child(3){grid-column:1!important;grid-row:2}
 .inv-album-contact .inv-chapter-photos,.inv-album-filmstrip .inv-chapter-photos{grid-template-columns:repeat(3,minmax(0,1fr))}
 .inv-album-contact .inv-chapter-photos .inv-shot,.inv-album-filmstrip .inv-chapter-photos .inv-shot{grid-column:auto!important;grid-row:auto!important}
 .inv-album-contact .inv-chapter-photos .inv-shot:first-child,.inv-album-filmstrip .inv-chapter-photos .inv-shot:first-child{grid-column:auto!important;grid-row:auto!important}
 .inv-album-visa .inv-chapter-photos,.inv-album-sleeves .inv-chapter-photos{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start}
 .inv-album-visa .inv-chapter-photos .inv-shot:first-child,.inv-album-sleeves .inv-chapter-photos .inv-shot:first-child{grid-column:1!important;grid-row:1/3}
 .inv-album-visa .inv-chapter-photos .inv-shot:nth-child(n+2),.inv-album-sleeves .inv-chapter-photos .inv-shot:nth-child(n+2){grid-column:2!important;grid-row:auto!important}
 .inv-album-postcards .inv-chapter-photos .inv-shot:first-child{max-width:none}
 .inv-album-glassgrid .inv-chapter-photos{grid-template-columns:repeat(2,minmax(0,1fr))}
 .inv-album-glassgrid .inv-chapter-photos .inv-shot:first-child{grid-column:1/-1!important;grid-row:auto;max-width:620px;justify-self:center}
 .inv-album-glassgrid .inv-chapter-photos .inv-shot:nth-child(n+2){grid-row:auto!important;grid-column:auto!important}
 .inv-album-popgrid .inv-chapter-photos{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .inv-album-popgrid .inv-chapter-photos .inv-shot:first-child{grid-column:1/-1!important;grid-row:auto!important;max-width:600px;justify-self:center}
 .inv-album-popgrid .inv-chapter-photos .inv-shot:nth-child(n+2){grid-column:auto!important;grid-row:auto!important}
 #inv-guestbook .inv-form,#inv-guestbook .inv-wishes{max-width:680px;margin-inline:auto}#inv-guestbook>h3{max-width:680px;margin:24px auto 12px}
}
@media(max-width:699px){
 .cover{padding:20px 16px;min-height:100svh}
 .post,.passport{padding:15px 13px}
 .movie,.frost{min-height:100svh}
 .inv-album-filmstrip .inv-album-chapter:has(.inv-film-controls) .inv-chapter-photos{display:flex;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;scroll-behavior:smooth;gap:0;overscroll-behavior-x:contain}
 .inv-album-filmstrip .inv-chapter-photos::-webkit-scrollbar{display:none}
 .inv-album-filmstrip .inv-album-chapter:has(.inv-film-controls) .inv-shot{flex:0 0 100%;max-width:none;scroll-snap-align:start}
 .inv-album-filmstrip .inv-album-chapter:has(.inv-film-controls) .inv-shot:focus-visible{outline-offset:-4px}
 .inv-album-filmstrip .inv-film-controls[data-ready]{display:flex}
 .inv-album-contact .inv-chapter-photos{grid-template-columns:repeat(2,minmax(0,1fr))}
 .inv-album-contact .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:first-child{grid-column:auto!important}
 .inv-album-contact .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:last-child{grid-column:1/-1!important}
 .inv-album-popgrid .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:first-child{grid-column:auto!important}
 .inv-album-popgrid .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:last-child{grid-column:1/-1!important}
 .inv-album-diptych .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:first-child{grid-column:auto!important}
 .inv-album-diptych .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:last-child{grid-column:1/-1!important}
 .inv-album-glassgrid .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:first-child{grid-column:auto!important}
 .inv-album-glassgrid .inv-album-chapter:nth-child(even) .inv-chapter-photos .inv-shot:last-child{grid-column:1/-1!important}
 .inv-album-visa .inv-chapter-photos .inv-shot:first-child{width:85%;justify-self:center}
 .inv-album-sleeves .inv-chapter-photos .inv-shot:first-child{width:94%;justify-self:center}
 .inv-album-glassgrid .inv-chapter-photos .inv-shot:first-child{width:100%}
 .inv-album-polaroids .inv-chapter-photos .inv-shot:first-child{width:86%;justify-self:start}
 .inv-album-postcards .inv-chapter-photos .inv-shot:first-child{width:90%;justify-self:end}
}
@media(max-width:699px) and (max-height:700px){
 .cover{gap:10px;padding-block:15px}.magazine .feature-photo img{height:clamp(210px,39svh,270px)}.magazine .headline h1{font-size:clamp(30px,9vw,42px)}
 .redpop .inkphoto{height:clamp(245px,45svh,320px)}.redpop .redcopy{padding:14px 16px}
 .notebook .paper-note{padding:15px 14px}.notebook .paper-note h1{font-size:clamp(34px,9vw,46px)}
 .post .post-copy{padding:12px 14px}.post .stamp-pic{height:clamp(180px,34svh,245px)}
 .passport .id-photo{height:clamp(155px,27svh,215px)}.passport .passport-globe{width:36px;height:36px;font-size:19px}
 .record .record-disc{width:min(67vw,260px);height:min(67vw,260px)}.pop .pop-photo{height:clamp(175px,30svh,220px)}
}
@media(max-width:350px){.cover{padding:16px 12px}.post,.passport{padding:12px 9px}.inv-extra{padding-inline:12px}.inv-chapter-photos{gap:8px}.redpop .redcopy{padding:14px}.pop .pop-bottom strong{font-size:11px;padding:5px}.film-date{line-height:1.5}.headline .go{font-size:10px}}
/* Final live visual pass: use natural width rather than letterboxed colour blocks. */
.cover .feature-photo img,.cover .inkphoto img,.cover .paper-photo img,.cover .swiss-image img,.cover .id-photo img{width:auto;max-width:100%;margin-inline:auto;background:transparent}
.redpop .inkphoto,.notebook .paper-photo,.passport .id-photo{width:fit-content;max-width:100%;margin-inline:auto}
.magazine .feature-photo,.swiss .swiss-image{background:transparent}
.magazine .feature-photo img{background:transparent}
.magazine .caption{border-bottom:1px solid #b8b2a0}
.frost .glass{position:relative;z-index:1}
@media(max-width:699px){
 .redpop,.record,.post,.pop{justify-content:space-between}
 .frost{background:linear-gradient(160deg,#253f51,#0c2130);gap:12px;justify-content:center}
 .frost .frost-top{order:-2;position:relative;z-index:1}
 .frost .frost-image{position:relative;inset:auto;width:100%;height:clamp(245px,44svh,440px);object-fit:cover;object-position:100% 50%;z-index:0;border-radius:18px}
 .frost .frost-orbit{right:8%;top:15%;z-index:1;font-size:45px;pointer-events:none}
 .frost::after{display:none}.frost .glass{padding:18px 15px;background:#142f4788;backdrop-filter:blur(8px)}
 .frost .glass h1{font-size:clamp(36px,10vw,58px)}
 .frost .glass p{margin:8px 0}.frost .glass strong{margin:10px 0 12px}
 .magazine .feature-photo img{height:clamp(260px,46svh,475px)}
 .swiss .swiss-image img{height:100%;width:auto;max-width:100%;object-fit:contain}
}
@media(min-width:700px){
 .frost .frost-image{object-position:100% 50%}.frost .glass{align-self:flex-start}
 .frost::after{background:linear-gradient(90deg,#0b253d9e,transparent 52%)}
 .frost .frost-orbit{right:auto;left:10%;top:14%}
}
@media(max-width:699px) and (max-height:700px){
 .frost .frost-image{height:clamp(220px,37svh,275px)}
 .magazine .feature-photo img{height:clamp(225px,42svh,295px)}
}
.inv-icon{display:inline-block;position:relative;flex:none;width:15px;height:15px;color:inherit}
.inv-icon-next::before,.inv-icon-prev::before,.inv-icon-expand::before{content:"";position:absolute;top:4px;right:3px;width:7px;height:7px;border:solid currentColor;border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
.inv-icon-prev{transform:rotate(180deg)}
.inv-icon-expand::before{top:2px;right:2px;transform:none}
.inv-icon-expand::after{content:"";position:absolute;inset:6px 1px auto 3px;border-top:1.5px solid currentColor;transform:rotate(-45deg)}
.cover .go [aria-hidden="true"]{display:inline-block;position:relative;width:12px;height:12px;font-size:0;vertical-align:middle}
.cover .go [aria-hidden="true"]::before{content:"";position:absolute;top:1px;right:1px;width:7px;height:7px;border:solid currentColor;border-width:1.5px 1.5px 0 0}
.cover .go [aria-hidden="true"]::after{content:"";position:absolute;inset:5px 1px auto 1px;border-top:1.5px solid currentColor;transform:rotate(-45deg)}
.inv-film-controls{display:none;align-items:center;justify-content:center;gap:12px;margin-top:10px}
.inv-film-controls button,.inv-controls button{display:inline-grid;place-items:center;min-width:44px;min-height:44px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 40%,transparent);background:var(--button);color:var(--buttonText);padding:0 13px}
.inv-film-controls button[aria-disabled=true]{opacity:.6;cursor:default}
.inv-film-controls output,.inv-controls strong{font:600 12px/1.3 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.inv-lightbox{width:min(calc(100% - 20px),860px);max-height:calc(100% - 16px);background:#241e2c;border:1px solid #f8ede96e;border-radius:18px;padding:8px;scrollbar-width:none;touch-action:pan-y}
.inv-lightbox img{max-height:min(72dvh,710px);border-radius:9px}
.inv-lightbox::backdrop{background:#16121be6;backdrop-filter:blur(5px)}
.inv-controls{justify-content:center;gap:10px}
.inv-controls button{background:#f4e9e4;color:#30243b}
.inv-controls .inv-close{margin-left:0}
.inv-controls button:focus-visible{outline-color:#fff}
.inv-extra-nav button,.inv-venue button,.inv-form button{border-radius:100px}
.inv-extra-nav button:hover,.inv-extra-nav button:focus-visible{background:var(--button);color:var(--buttonText)}
.inv-extra .inv-extras-title{position:relative}
.inv-extra .inv-extras-title::after{content:"";display:block;position:absolute;bottom:-4px;left:0;width:7px;height:7px;border:1px solid currentColor;background:var(--bg);transform:rotate(45deg)}
#inv-story,#inv-venue,#inv-gifts,#inv-guestbook{background:radial-gradient(ellipse at 92% 2%,color-mix(in srgb,var(--ink) 9%,transparent),transparent 62%);border-radius:12px}
.inv-thanks::before{content:"";display:block;width:30px;height:30px;margin:0 auto 18px;border:4px double currentColor;border-radius:50%;opacity:.65}
@media(prefers-reduced-motion:reduce){.inv-chapter-photos{scroll-behavior:auto!important}}
`;

export const stationeryCss = `
:root { --inv-detail: color-mix(in srgb, var(--ink) 44%, transparent); }
.cover { isolation: isolate; }
.cover::before {
  content: "";
  position: absolute;
  inset: clamp(6px, 1.2vw, 16px);
  z-index: 5;
  pointer-events: none;
  background:
    linear-gradient(currentColor,currentColor) left top/20px 1px,
    linear-gradient(currentColor,currentColor) left top/1px 20px,
    linear-gradient(currentColor,currentColor) right bottom/20px 1px,
    linear-gradient(currentColor,currentColor) right bottom/1px 20px;
  background-repeat: no-repeat;
  opacity: .36;
}
.cover .go { box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 16%, transparent); transition: box-shadow .2s, translate .2s; }
.cover .go:hover { translate: 0 -2px; box-shadow: 0 6px 0 color-mix(in srgb, var(--ink) 20%, transparent); }
#inv-story .inv-milestone, #inv-venue .inv-venue, #inv-gifts .inv-venue {
  border-radius: 10px;
  background: radial-gradient(ellipse at 100% 0%, color-mix(in srgb, var(--ink) 8%, transparent), transparent 65%);
}
#inv-story .inv-milestone::before { content:""; display:block; width:19px; height:5px; margin-bottom:9px; border-block:1px solid var(--inv-detail); }
#inv-guestbook .inv-form { border-top: 1px solid var(--inv-detail); padding-top: 14px; }
.inv-thanks { background: radial-gradient(ellipse at center, color-mix(in srgb, var(--ink) 9%, transparent), transparent 67%); }
.inv-thanks::before { width:34px; height:34px; border-radius:44% 44% 50% 50%; transform:rotate(-12deg); }
@media(prefers-reduced-motion:reduce){.cover .go{transition:none}.cover .go:hover{translate:none}}
`;
