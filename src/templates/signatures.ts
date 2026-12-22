/**
 * Frases de assinatura padrão das famílias que têm esse espaço no layout.
 * O conteúdo do cartão pode sobrescrever (texto) ou esconder (string vazia);
 * null significa "usar o padrão do modelo".
 */
export const DEFAULT_SIGNATURES: Record<string, string> = {
  apetite: 'feito com carinho, do jeitinho daqui',
  delicado: 'Feito com carinho',
  cafe: 'feito com calma',
  atelie: 'com tempo e afeto',
};

export function defaultSignatureFor(familyKey: string): string | null {
  return DEFAULT_SIGNATURES[familyKey] ?? null;
}

/** Resolve a frase final: null usa o padrão da família; "" esconde; qualquer outro texto substitui. */
export function resolveSignature(familyKey: string, signature: string | null): string | null {
  if (signature === null) return defaultSignatureFor(familyKey);
  return signature;
}
