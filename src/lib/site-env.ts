/** Host that serves uploaded media; the only external host template iframes may load images from. */
export function storageHost(): string {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').host || 'localhost';
  } catch {
    return 'localhost';
  }
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100').replace(/[/]+$/, '');
}
