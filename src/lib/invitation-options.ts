import { aiAlbums, type AiAlbum } from './ai-albums.ts';
export const invitationSeasons = ['spring','summer','autumn','winter'] as const;
export type InvitationSeason = typeof invitationSeasons[number];
export type InvitationProfile = { bride:string; groom:string; brideParents:string; groomParents:string; story:string; ceremonyDate:string; ceremonyTime:string; venue:string; address:string; brideDate:string; brideTime:string; brideVenue:string; thanks:string };
export const demoInvitationProfile:InvitationProfile={bride:'Minh Anh',groom:'Gia Huy',brideParents:'Nguyễn Văn An & Trần Thị Lan',groomParents:'Lê Văn Minh & Phạm Thị Hoa',story:'Từ những ngày đầu quen nhau đến khoảnh khắc quyết định về chung một nhà, cảm ơn bạn đã là một phần trong hành trình của chúng mình.',ceremonyDate:'2027-06-20',ceremonyTime:'11:00',venue:'Trung tâm tiệc cưới Hoa Viên',address:'TP. Hồ Chí Minh',brideDate:'2027-06-19',brideTime:'09:00',brideVenue:'Tại tư gia nhà gái · TP. Hồ Chí Minh',thanks:'Sự hiện diện của bạn là niềm hạnh phúc lớn nhất. Hẹn gặp bạn trong ngày chúng mình viết chương tiếp theo!'};
export const albumLayouts=['concept','feature','mosaic','filmstrip','polaroids','contact'] as const;
export const invitationFonts=['concept','serif','sans','mono'] as const;
export type AlbumLayout=typeof albumLayouts[number];
export type InvitationFont=typeof invitationFonts[number];
export type InvitationOptions = { galleryAlbum?:AiAlbum["slug"]; albumLayout?:AlbumLayout; fontStyle?:InvitationFont; openingEffect?:boolean; season: InvitationSeason | ''; coverX: number; coverY: number; brideQr: string; brideAccount: string; groomQr: string; groomAccount: string; albumUrls: string[]; useAlbumCover: boolean; profile: InvitationProfile };
export const emptyInvitationOptions: InvitationOptions = {season:'',coverX:50,coverY:50,brideQr:'',brideAccount:'',groomQr:'',groomAccount:'',albumUrls:[],useAlbumCover:false,profile:{...demoInvitationProfile}};
const marker=/<meta name="hezb-invitation-options" content="([^"]*)">/i;
function safeQr(url:unknown):string {
  if(typeof url!=='string')return '';
  try { const u=new URL(url);return u.protocol==='https:'&&u.pathname.startsWith('/storage/v1/object/public/wedding-media/')&&!u.username&&!u.password?u.href:''; }catch{return ''}
}
function readProfile(value:unknown):InvitationProfile{
 const result={...demoInvitationProfile};if(!value||typeof value!=='object')return result;
 const raw=value as Record<string,unknown>;
 for(const key of Object.keys(result) as (keyof InvitationProfile)[]){
   const text=raw[key];if(typeof text!=='string'||!text.trim())continue;
   if(key.endsWith('Date')){if(/^\d{4}-\d{2}-\d{2}$/.test(text)&&!Number.isNaN(new Date(text+'T12:00:00Z').getTime()))result[key]=text;continue}
   if(key.endsWith('Time')){if(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(text))result[key]=text;continue}
   result[key]=text.trim().slice(0,key==='story'||key==='thanks'?600:180);
 }
 return result;
}
function validPosition(v:unknown):number{return typeof v==='number'&&Number.isFinite(v)?Math.min(100,Math.max(0,Math.round(v))):50}
export function readInvitationOptions(html:string):InvitationOptions {
  try { const raw=html.match(marker)?.[1];if(!raw){const p=html.match(/--pos:\s*(\d+)%\s+(\d+)%/);return {...emptyInvitationOptions,coverX:p?Number(p[1]):50,coverY:p?Number(p[2]):50}};const d=JSON.parse(decodeURIComponent(raw));
    return {...(aiAlbums.some(a=>a.slug===d.galleryAlbum)?{galleryAlbum:d.galleryAlbum}:{}),...(albumLayouts.includes(d.albumLayout)?{albumLayout:d.albumLayout}:{}),...(invitationFonts.includes(d.fontStyle)?{fontStyle:d.fontStyle}:{}),...(typeof d.openingEffect==='boolean'?{openingEffect:d.openingEffect}:{}),season:invitationSeasons.includes(d.season)?d.season:'',coverX:validPosition(d.coverX),coverY:validPosition(d.coverY),brideQr:safeQr(d.brideQr),groomQr:safeQr(d.groomQr),brideAccount:typeof d.brideAccount==='string'?d.brideAccount.slice(0,120):'',groomAccount:typeof d.groomAccount==='string'?d.groomAccount.slice(0,120):'',albumUrls:Array.isArray(d.albumUrls)?d.albumUrls.map(safeQr).filter(Boolean).slice(0,30):[],useAlbumCover:d.useAlbumCover===true,profile:readProfile(d.profile)};
  }catch{return {...emptyInvitationOptions}}
}
export function writeInvitationOptions(html:string,options:InvitationOptions):string {
  if(!html.trim())return html;
  const encoded=encodeURIComponent(JSON.stringify(options));const meta='<meta name="hezb-invitation-options" content="'+encoded+'">';
  return html.match(marker)?html.replace(marker,()=>meta):html.replace(/<\/head>/i,()=>meta+'</head>');
}
