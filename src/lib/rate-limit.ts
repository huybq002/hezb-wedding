import { getCloudflareContext } from '@opennextjs/cloudflare';
import { headers } from 'next/headers';

type RateLimitBinding = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
};

declare global {
  interface CloudflareEnv {
    WEDDING_RATE_LIMITER?: RateLimitBinding;
  }
}

export type RateLimitScope = 'lead' | 'login' | 'view' | 'like' | 'wish';

function firstForwardedIp(value: string | null): string {
  return value?.split(',')[0]?.trim() || '';
}

async function requestKey(scope: RateLimitScope): Promise<string> {
  const requestHeaders = await headers();
  const ip = requestHeaders.get('cf-connecting-ip')?.trim()
    || firstForwardedIp(requestHeaders.get('x-forwarded-for'))
    || requestHeaders.get('x-real-ip')?.trim()
    || 'unknown';
  return `${scope}:${ip.slice(0, 128)}`;
}

/** True when the caller may proceed. Local runs have no Cloudflare binding and are never limited. */
export async function checkRateLimit(scope: RateLimitScope): Promise<boolean> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = env.WEDDING_RATE_LIMITER;
    if (!limiter) return true;
    const result = await limiter.limit({ key: await requestKey(scope) });
    return result.success;
  } catch {
    return true;
  }
}
