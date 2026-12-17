/** Só aceita destinos internos das áreas logadas, evitando open redirect. */
export function sanitizeNext(next: unknown): string {
  if (typeof next !== 'string') return '/cartoes';
  const value = next.trim();
  if (!/^\/(cartoes|conta)(\/[A-Za-z0-9._~\-/]*)?$/.test(value)) return '/cartoes';
  if (value.includes('//') || value.includes('..') || value.includes('\\')) return '/cartoes';
  return value;
}

export function loginHref(next?: string): string {
  const target = sanitizeNext(next);
  return target === '/cartoes' ? '/entrar' : `/entrar?next=${encodeURIComponent(target)}`;
}
