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
