export const SLUG_MIN = 3;
export const SLUG_MAX = 40;

/** Palavras que não podem virar endereço público para evitar confusão com rotas do site. */
export const RESERVED_SLUGS = new Set([
  'api',
  'admin',
  'auth',
  'cartoes',
  'conta',
  'criar-conta',
  'entrar',
  'termos',
  'privacidade',
  'render',
  'render-sample',
  'web-sample',
  '_next',
  'null',
  'undefined',
]);

/** Converte qualquer texto em um slug: minúsculas, sem acentos, hífens simples, 3–40 caracteres. */
export function normalizeSlugInput(input: string): string {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, '');
  return normalized;
}

/** Devolve a mensagem de erro (em pt-BR) ou null quando o endereço é válido. */
export function validateSlug(input: string): string | null {
  const slug = normalizeSlugInput(input);
  if (!slug) return 'Escolha um endereço para a sua página.';
  if (slug.length < SLUG_MIN) return `O endereço precisa ter pelo menos ${SLUG_MIN} caracteres.`;
  if (RESERVED_SLUGS.has(slug)) return 'Esse endereço é reservado. Escolha outro.';
  return null;
}

/** Sugere um endereço a partir do nome do negócio. */
export function suggestSlug(businessName: string): string {
  const slug = normalizeSlugInput(businessName);
  if (slug.length >= SLUG_MIN && !RESERVED_SLUGS.has(slug)) return slug;
  const fallback = slug ? `${slug}-negocio` : 'meu-negocio';
  return fallback.slice(0, SLUG_MAX).replace(/-+$/g, '');
}

/** Acrescenta um sufixo (ex.: -2, -whats) respeitando o limite de 40 caracteres. */
export function withSlugSuffix(base: string, suffix: string | number): string {
  const cleanBase = normalizeSlugInput(base) || 'meu-negocio';
  const tail = normalizeSlugInput(String(suffix));
  if (!tail) return cleanBase;
  const fullSuffix = `-${tail}`;
  const room = SLUG_MAX - fullSuffix.length;
  const trimmedBase = cleanBase.slice(0, Math.max(1, room)).replace(/-+$/g, '') || 'negocio';
  return `${trimmedBase}${fullSuffix}`.slice(0, SLUG_MAX).replace(/-+$/g, '');
}

export function buildPublicPath(slug: string): string {
  return `/c/${normalizeSlugInput(slug)}`;
}

export function buildPublicUrl(slug: string, origin: string): string {
  return `${origin.replace(/\/+$/, '')}${buildPublicPath(slug)}`;
}
