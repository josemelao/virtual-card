import { anchorId } from '@/features/cards/format';
import type { Catalog, CatalogItem, TextScale } from '@/features/cards/schema';
import { CATALOG_GRID, estimateCatalogItemHeight, type CatalogEstimateContext } from './layout-spec';
import type { CatalogVariant } from './types';

export { CATALOG_GRID, estimateCatalogItemHeight } from './layout-spec';
export type { CatalogEstimateContext } from './layout-spec';

export interface PlannedSection {
  categoryId: string;
  name: string;
  /** Âncora apenas na primeira seção da categoria (primeira página em que ela aparece). */
  anchorId: string | null;
  continuation: boolean;
  items: CatalogItem[];
}

export interface PlannedCatalogPage {
  /** 1-based, dentro do catálogo (sem contar capa e sumário). */
  index: number;
  anchorId: string;
  sections: PlannedSection[];
}

export interface PlannedIndexEntry {
  categoryId: string;
  name: string;
  href: string;
  itemCount: number;
}

export interface CatalogPlan {
  pages: PlannedCatalogPage[];
  hasIndex: boolean;
  indexEntries: PlannedIndexEntry[];
  /** Para onde o botão da capa aponta (null quando não há catálogo com itens). */
  coverTargetAnchor: string | null;
}

export function categoryAnchor(categoryId: string): string {
  return `cat-${anchorId(categoryId)}`;
}

export function catalogPageAnchor(pageIndex: number): string {
  return `catalog-p-${pageIndex}`;
}

export const CATALOG_INDEX_ANCHOR = 'catalog-index';

/**
 * Divide o catálogo em páginas sem cortar itens e sem deixar cabeçalho órfão.
 * Cada item ocupa a altura estimada do seu próprio conteúdo (nome/descrição/preço/foto),
 * então cartões curtos não desperdiçam espaço e textos longos continuam sem estouro.
 * Categorias sem itens são ignoradas. Função pura — sem React, sem DOM.
 */
export function planCatalog(
  catalog: Pick<Catalog, 'categories'> & Partial<Pick<Catalog, 'verb'>>,
  scale?: TextScale,
  variant: CatalogVariant = 'linen',
  context: Omit<CatalogEstimateContext, 'verb'> = {},
): CatalogPlan {
  const grid = CATALOG_GRID;
  const estimateContext: CatalogEstimateContext = { ...context, verb: catalog.verb };
  const activeCategories = catalog.categories.filter((category) => category.items.length > 0);
  const pages: PlannedSection[][] = [];
  let current: PlannedSection[] = [];
  let used = 0;

  const flush = () => {
    if (current.length > 0) pages.push(current);
    current = [];
    used = 0;
  };

  for (const category of activeCategories) {
    const anchor = categoryAnchor(category.id);
    const heights = category.items.map((item) => estimateCatalogItemHeight(item, scale, variant, estimateContext));
    let cursor = 0;
    while (cursor < category.items.length) {
      const isStart = cursor === 0;
      const headerHeight = isStart ? grid.categoryHeaderHeight : grid.continuationHeaderHeight;
      const remaining = grid.contentHeight - used;
      if (remaining < headerHeight + heights[cursor]) {
        flush();
        continue;
      }
      const spaceAfterHeader = grid.contentHeight - used - headerHeight;
      let fit = 0;
      let blockHeight = 0;
      while (cursor + fit < category.items.length && blockHeight + heights[cursor + fit] <= spaceAfterHeader) {
        blockHeight += heights[cursor + fit];
        fit++;
      }
      const items = category.items.slice(cursor, cursor + fit);
      current.push({
        categoryId: category.id,
        name: category.name,
        anchorId: isStart ? anchor : null,
        continuation: !isStart,
        items,
      });
      used += headerHeight + blockHeight;
      cursor += fit;
    }
  }
  flush();

  const plannedPages: PlannedCatalogPage[] = pages.map((sections, index) => ({
    index: index + 1,
    anchorId: catalogPageAnchor(index + 1),
    sections,
  }));

  const indexEntries: PlannedIndexEntry[] = activeCategories.map((category) => ({
    categoryId: category.id,
    name: category.name,
    href: `#${categoryAnchor(category.id)}`,
    itemCount: category.items.length,
  }));

  const hasIndex = plannedPages.length > 1 && activeCategories.length >= 2;
  const coverTargetAnchor = hasIndex ? CATALOG_INDEX_ANCHOR : plannedPages[0]?.anchorId ?? null;

  return { pages: plannedPages, hasIndex, indexEntries, coverTargetAnchor };
}
