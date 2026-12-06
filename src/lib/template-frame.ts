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
  return html.replace(/<base[^>]*>/gi, '').replace(/<meta[^>]*http-equiv=["']?refresh["']?[^>]*>/gi, '');
}

function cspMeta(storageHost: string): string {
  const host = `https://${storageHost}`;
  const policy = [
    "default-src 'none'",
    "connect-src 'none'",
    `img-src data: blob: ${host}`,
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
export function buildSrcdoc(html: string, storageHost: string): string {
  const clean = sanitizeTemplateHtml(html);
  const meta = cspMeta(storageHost);
  if (/<head[^>]*>/i.test(clean)) return clean.replace(/<head[^>]*>/i, (open) => `${open}${meta}`);
  if (/<html[^>]*>/i.test(clean)) return clean.replace(/<html[^>]*>/i, (open) => `${open}<head>${meta}</head>`);
  return `<!doctype html><html><head>${meta}</head><body>${clean}</body></html>`;
}

/** Scale that fits a frame of frameWidth into boxWidth; never above 1. */
export function scaleToFit(frameWidth: number, boxWidth: number): number {
  if (!(boxWidth > 0)) return 1;
  return Math.min(1, boxWidth / frameWidth);
}
