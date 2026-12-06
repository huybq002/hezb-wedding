type Store = Pick<Storage, 'getItem' | 'setItem'>;

const prefix = 'hezb-wedding:';

function read(storage: Store, key: string): string | null {
  try { return storage.getItem(key); } catch { return null; }
}

function write(storage: Store, key: string, value: string): void {
  try { storage.setItem(key, value); } catch { /* private mode: counting stays best-effort */ }
}

/** Low-trust, per-device guard. Views count once per slug; likes always pass because they toggle. */
export function shouldCount(kind: 'view' | 'like', slug: string, storage: Store): boolean {
  if (kind === 'like') return true;
  const key = `${prefix}view:${slug}`;
  if (read(storage, key)) return false;
  write(storage, key, '1');
  return true;
}

export function isLiked(slug: string, storage: Store): boolean {
  return read(storage, `${prefix}like:${slug}`) === '1';
}

/** Returns +1 when the device has not liked this slug, -1 when it has, and records the new state. */
export function nextLikeDelta(slug: string, storage: Store): -1 | 1 {
  const key = `${prefix}like:${slug}`;
  const liked = read(storage, key) === '1';
  write(storage, key, liked ? '0' : '1');
  return liked ? -1 : 1;
}

export function formatCount(value: number, locale: 'vi' | 'en' = 'vi'): string {
  if (value < 10) return locale === 'vi' ? 'Mới' : 'New';
  if (value <= 999) return String(value);
  const thousands = Math.round(value / 100) / 10;
  const text = String(thousands).replace('.', locale === 'vi' ? ',' : '.');
  return `${text}k`;
}
