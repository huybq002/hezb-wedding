import { resolveSeason, seasons, type Season } from './seasons.ts';
import { albumImage, seasonalGallery } from './ai-albums.ts';
import { templateCover } from './template-cover.ts';

const systemMarker=/<meta name="hezb-system-season" content="(?:spring|summer|autumn|winter|off)">/gi;
export function setSystemSeason(html:string|null,mode:unknown,date?:Date):string|null{
  if(!html)return html;
  const season=resolveSeason(mode,date);
  return html.replace(systemMarker,'').replace(/<\/head>/i,`<meta name="hezb-system-season" content="${season}"></head>`);
}
export function readSystemSeason(html:string):Season|'off'|undefined{
  const s=html.match(/<meta name="hezb-system-season" content="(spring|summer|autumn|winter|off)">/i)?.[1];
  return s==='off'?'off':seasons.find(x=>x===s);
}
export const seasonNames:Record<Season,string>={spring:'Mùa xuân',summer:'Mùa hạ',autumn:'Mùa thu',winter:'Mùa đông'};
// The system uses the existing complete library albums, with 15 photos in each invitation.
export const systemGalleryPath=(season:Season,index:number)=>albumImage(seasonalGallery[season],index);
export const systemCoverIndex=(theme:string)=>["heritage","cinema","modern","vinyl","luxury","korean"].includes(theme)?7:1;
export function seasonAlbumPath(season:string,index:number){return '/images/templates/seasons/'+season+'/'+String(index).padStart(2,'0')+'.webp'}
/** Only bundled sample photos follow the system; an uploaded client cover is never overwritten. */
export function isBundledCover(html:string):boolean{
  return /^\/images\/(?:templates|ai-albums)\//.test(templateCover(html));
}
