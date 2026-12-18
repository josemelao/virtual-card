import type { TextScale } from '@/features/cards/schema';
import type { CssVars } from './types';
import { CATALOG_ITEM_HEIGHTS } from './layout-spec';

/**
 * Presets de legibilidade do cartão. O menor nível é "Amplo" (padrão), já pensado
 * para leitura no celular; "Maior" e "Máximo" ampliam os textos secundários.
 */
export const TEXT_SCALE_FACTORS: Record<TextScale, number> = {
  amplo: 1,
  maior: 1.12,
  maximo: 1.25,
};

/** O catálogo tem sua própria escala (mais contida) para manter descrições de 160 caracteres sem cortes. */
export const CATALOG_SCALE_FACTORS: Record<TextScale, number> = {
  amplo: 1,
  maior: 1.06,
  maximo: 1.12,
};

export const TEXT_SCALE_OPTIONS: { value: TextScale; label: string; description: string }[] = [
  { value: 'amplo', label: 'Amplo', description: 'Piso de legibilidade para o celular — padrão recomendado para todos os cartões.' },
  { value: 'maior', label: 'Maior', description: 'Textos secundários ~12% maiores; o catálogo passa a ter menos itens por página.' },
  { value: 'maximo', label: 'Máximo', description: 'Textos secundários ~25% maiores; prioridade total para leitura, com menos itens por página.' },
];

/** Variáveis CSS que herdam para todas as páginas do cartão (capa, sumário, catálogo e prévia). */
export function textScaleCssVars(scale: TextScale | undefined): CssVars {
  const resolved = scale ?? 'amplo';
  return {
    '--text-scale': TEXT_SCALE_FACTORS[resolved] ?? 1,
    '--catalog-scale': CATALOG_SCALE_FACTORS[resolved] ?? 1,
    '--catalog-item-height': `${CATALOG_ITEM_HEIGHTS[resolved] ?? CATALOG_ITEM_HEIGHTS.amplo}px`,
  };
}

/** Estilo inline da foto de capa: ponto focal + zoom, compartilhado por todos os modelos e pela página web. */
export function coverPhotoStyle(cover: { coverPhotoFocus: { x: number; y: number; zoom: number } }) {
  const { x, y, zoom } = cover.coverPhotoFocus;
  return {
    objectPosition: `${x}% ${y}%`,
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: `${x}% ${y}%`,
  };
}
