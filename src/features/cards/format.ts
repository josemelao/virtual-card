import { LIMITS } from './schema';

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/** Formata centavos em reais com espaço comum (sem NBSP), para exibição estável em PDF e testes. */
export function formatPrice(cents: number): string {
  return brl.format(cents / 100).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Converte o texto do campo de preço (mascarado ou não) em centavos. Qualquer não-dígito é ignorado. */
export function priceInputToCents(input: string): number | null {
  const digits = input.replace(/\D/g, '').slice(0, 7);
  if (!digits) return null;
  return Number.parseInt(digits, 10);
}

/** Formata centavos para o campo de preço. */
export function centsToPriceInput(cents: number | null): string {
  if (cents === null) return '';
  return formatPrice(cents);
}

/**
 * Interpreta o que a pessoa digitou como reais e devolve centavos.
 * "120" → R$ 120,00 · "120,5" → R$ 120,50 · "1.234,56" → R$ 1.234,56
 * "1.234" → R$ 1.234,00 · "120.50" → R$ 120,50. Texto sem número vira null.
 */
export function parsePriceToCents(raw: string): number | null {
  const text = raw.replace(/R\$/gi, '').replace(/\s+/g, '').replace(/[^\d.,]/g, '');
  if (!/\d/.test(text)) return null;

  let normalized: string;

  if (text.includes(',')) {
    // A última vírgula é o separador decimal; tudo antes dela são os reais (sem pontos).
    const lastComma = text.lastIndexOf(',');
    const integerDigits = text.slice(0, lastComma).replace(/\D/g, '');
    const fractionDigits = text.slice(lastComma + 1).replace(/\D/g, '');
    normalized = `${integerDigits || '0'}.${fractionDigits}`;
  } else if (text.includes('.')) {
    const parts = text.split('.');
    const isThousands = parts.length > 1 && parts.slice(1).every((part) => part.length === 3);
    normalized = isThousands ? parts.join('') : `${parts.slice(0, -1).join('') || '0'}.${parts[parts.length - 1]}`;
  } else {
    normalized = text;
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return Math.min(Math.round(value * 100), LIMITS.maxPriceCents);
}

/** Formata centavos para edição: "120,00", "29,90", "0,50" (sem R$). */
export function priceToEditable(cents: number | null): string {
  if (cents === null) return '';
  return (cents / 100).toFixed(2).replace('.', ',');
}

export function slugifyFilename(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
}

export function buildPdfFilename(businessName: string): string {
  const slug = slugifyFilename(businessName);
  return slug ? `cartao-${slug}.pdf` : 'cartao.pdf';
}

/** Sanitiza um id para uso como âncora interna de PDF. */
export function anchorId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'secao';
}
