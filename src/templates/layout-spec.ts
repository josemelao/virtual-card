import type { TextScale } from '@/features/cards/schema';

/** Dimensões compartilhadas por TODOS os modelos. O planejador depende delas. */
export const PAGE = {
  width: 1080,
  height: 1920,
  paddingX: 72,
  paddingTop: 72,
  paddingBottom: 56,
} as const;

/**
 * Altura de cada item do catálogo conforme o preset de legibilidade.
 * O CSS usa a mesma variável (--catalog-item-height) — mantenha em sincronia com text-scale.ts.
 */
export const CATALOG_ITEM_HEIGHTS: Record<TextScale, number> = {
  amplo: 360,
  maior: 430,
  maximo: 460,
};

export const CATALOG_GRID = {
  /** Altura reservada para o cabeçalho da página de catálogo (kicker + título + respiro). */
  headerHeight: 160,
  /** Altura reservada para o rodapé (marca + numeração). */
  footerHeight: 56,
  /** Respiro entre o cabeçalho e a primeira seção. */
  gapAfterHeader: 24,
  gapBeforeFooter: 16,
  /** Avanço vertical de cada bloco (inclui os espaçamentos internos). */
  categoryHeaderHeight: 92,
  continuationHeaderHeight: 56,
  itemHeight: CATALOG_ITEM_HEIGHTS.amplo,
  /** Altura útil para seções + itens. Derivada: 1920 - 72 - 160 - 24 - 16 - 56 - 56 = 1536. */
  contentHeight: 1920 - 72 - 160 - 24 - 16 - 56 - 56,
  maxItemsPerPage: 4,
  /** Índice: até 6 entradas cabem com folga em uma página. */
  indexEntryHeight: 150,
} as const;

export type CatalogGrid = { [K in keyof typeof CATALOG_GRID]: number };

/** Grade efetiva do catálogo para o preset escolhido (itens mais altos = menos itens por página). */
export function catalogGridFor(scale: TextScale | undefined): CatalogGrid {
  const itemHeight = CATALOG_ITEM_HEIGHTS[scale ?? 'amplo'] ?? CATALOG_ITEM_HEIGHTS.amplo;
  return {
    ...CATALOG_GRID,
    itemHeight,
    maxItemsPerPage: Math.max(
      1,
      Math.floor((CATALOG_GRID.contentHeight - CATALOG_GRID.categoryHeaderHeight) / itemHeight),
    ),
  };
}

export const COVER_GRID = {
  paddingX: 72,
  paddingTop: 76,
  paddingBottom: 56,
  actionHeight: 102,
  actionGap: 18,
  maxActions: 5,
} as const;
