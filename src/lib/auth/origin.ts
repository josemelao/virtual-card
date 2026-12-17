import 'server-only';
import { headers } from 'next/headers';
import { getSiteUrl } from '@/config/brand';

/** Origem pública da requisição (para links de e-mail e OAuth), com fallback para NEXT_PUBLIC_SITE_URL. */
export async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get('origin');
  if (origin) {
    try {
      const url = new URL(origin);
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.origin;
    } catch {
      // usa o fallback abaixo
    }
  }
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host) {
    const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return getSiteUrl();
}
