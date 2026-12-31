// Only the explicit cover images in our premium documents is edited; other HTML is preserved.
const cover = /(<img\s+data-template-cover\s+src=")([^"]*)(")/i;
export function templateCover(html: string): string {
  return cover.exec(html)?.[2] ?? '';
}
export function replaceTemplateCover(html: string, url: string): string {
  if (!/^(?:https:\/\/[^\s<>"']+|\/images\/(?:templates|ai-albums)\/[^\s<>"']+)$/.test(url)) return html;
  return html.replace(new RegExp(cover.source, 'gi'), (_match, before: string, _old: string, after: string) =>
    before + url.replaceAll('&', '&amp;') + after);
}
