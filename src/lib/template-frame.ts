import { enrichSignatureInvitation } from './invitation-extras.ts';
export const FRAMES = {
  portrait: { width: 360, height: 640 },
  landscape: { width: 1280, height: 720 },
} as const;

export const MAX_TEMPLATE_BYTES = 512000;

export type FrameMode = keyof typeof FRAMES;

export function validateTemplateHtml(html: string): { ok: true } | { ok: false; message: string } {
  if (html.trim().length === 0) return { ok: false, message: 'Template HTML is empty' };
  const bytes = new TextEncoder().encode(html).length;
  if (bytes > MAX_TEMPLATE_BYTES) return { ok: false, message: `Template HTML is ${Math.ceil(bytes / 1024)} KB; the size limit is 500 KB` };
  return { ok: true };
}

/** Removes tags that could redirect the frame or rebase its URLs. */
export function sanitizeTemplateHtml(html: string): string {
  return html.replace(/<base[^>]*>/gi, '').replace(/<meta[^>]*http-equiv\s*=\s*["']?\s*refresh["']?[^>]*>/gi, '');
}

function cspMeta(storageHost: string, siteOrigin?: string): string {
  const host = `https://${storageHost}`;
  let assets = '';
  try {
    const url = new URL(siteOrigin ?? '');
    if (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) assets = ` ${url.origin}/images/templates/ ${url.origin}/images/ai-albums/`;
  } catch { /* No site assets when the origin is missing. */ }
  const policy = [
    "default-src 'none'",
    "connect-src 'none'",
    `img-src data: blob: ${host}${assets}`,
    `media-src data: blob: ${host}`,
    'font-src data:',
    "style-src 'unsafe-inline'",
    "script-src 'unsafe-inline'",
    "form-action 'none'",
    "frame-src 'none'",
  ].join('; ');
  return `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
}

/** Builds the iframe srcdoc: sanitised HTML with the CSP meta as the first element of head. */
export function buildSrcdoc(html: string, storageHost: string, siteOrigin?: string, presentation: 'interactive' | 'poster' = 'interactive', options:{opening?:boolean}={}): string {
  // Drop comments first so a commented-out <head> cannot capture the CSP; match <head> exactly, never <header>.
  const clean = sanitizeTemplateHtml(enrichSignatureInvitation(html, presentation === 'poster',options)).replace(/<!--[\s\S]*?-->/g, '');
  const meta = cspMeta(storageHost, siteOrigin);
  const styles = '<style>html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}'
    + (presentation === 'poster' ? 'html,body{overflow:hidden!important}' : '')
    + '</style>';
  const headContent = meta + styles;
  if (/<head(?=[\s>/])[^>]*>/i.test(clean)) return clean.replace(/<head(?=[\s>/])[^>]*>/i, (open) => `${open}${headContent}`);
  if (/<html(?=[\s>/])[^>]*>/i.test(clean)) return clean.replace(/<html(?=[\s>/])[^>]*>/i, (open) => `${open}<head>${headContent}</head>`);
  return `<!doctype html><html><head>${headContent}</head><body>${clean}</body></html>`;
}

/** Scale that fits a frame of frameWidth into boxWidth; never above 1. */
export function scaleToFit(frameWidth: number, boxWidth: number): number {
  if (!(boxWidth > 0)) return 1;
  return Math.min(1, boxWidth / frameWidth);
}
