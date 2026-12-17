/** Dimensões compartilhadas por TODOS os modelos. O planejador depende delas. */
export const PAGE = {
  width: 1080,
  height: 1920,
  paddingX: 72,
  paddingTop: 72,
  paddingBottom: 56,
} as const;

export const CATALOG_GRID = {
  /** Altura reservada para o cabeçalho da página de catálogo (kicker + título + respiro). */
  headerHeight: 148,
  /** Altura reservada para o rodapé (marca + numeração). */
  footerHeight: 56,
  /** Respiro entre o cabeçalho e a primeira seção. */
  gapAfterHeader: 24,
  gapBeforeFooter: 16,
  /** Avanço vertical de cada bloco (inclui os espaçamentos internos). */
  categoryHeaderHeight: 92,
  continuationHeaderHeight: 56,
  itemHeight: 152,
  /** Altura útil para seções + itens. Derivada: 1920 - 72 - 148 - 24 - 16 - 56 - 56 = 1548. */
  contentHeight: 1920 - 72 - 148 - 24 - 16 - 56 - 56,
  maxItemsPerPage: 9,
  /** Índice: até 6 entradas cabem com folga em uma página. */
  indexEntryHeight: 150,
} as const;

export const COVER_GRID = {
  paddingX: 72,
  paddingTop: 76,
  paddingBottom: 56,
  actionHeight: 102,
  actionGap: 18,
  maxActions: 5,
} as const;

export type CatalogGrid = typeof CATALOG_GRID;
