import { anchorId } from '@/features/cards/format';
import type { TextScale } from '@/features/cards/schema';
import { buildCardRenderModel, catalogCtaLabel } from '@/templates/render-model';
import type { CatalogRenderItem, CoverModel } from '@/templates/types';

export interface WebSection {
  categoryId: string;
  name: string;
  continuation: boolean;
  items: CatalogRenderItem[];
}

export interface WebCoverSlide {
  kind: 'cover';
  id: 'wc-pagina-capa';
}

export interface WebIndexEntry {
  categoryId: string;
  name: string;
  itemCount: number;
  /** Índice (0-based) do slide que abre a categoria. */
  slideIndex: number;
}

export interface WebIndexSlide {
  kind: 'index';
  id: 'wc-pagina-sumario';
  title: string;
  subtitle: string;
  entries: WebIndexEntry[];
}

export interface WebCatalogSlide {
  kind: 'catalog';
  id: string;
  anchorId: string;
  sections: WebSection[];
}

export type WebSlide = WebCoverSlide | WebIndexSlide | WebCatalogSlide;

export interface WebCategory {
  id: string;
  /** Âncora DOM da seção na página de catálogo. */
  anchor: string;
  name: string;
  itemCount: number;
  slideIndex: number;
}

export interface WebCardModel {
  cover: CoverModel;
  /** Mesma sequência lógica do PDF: capa, [sumário], páginas de catálogo. */
  slides: WebSlide[];
  categories: WebCategory[];
  hasCatalog: boolean;
  catalogTitle: string;
  catalogCta: { label: string; targetSlide: number } | null;
  textScale: TextScale;
}

export function webCategoryAnchor(categoryId: string): string {
  return `wc-cat-${anchorId(categoryId)}`;
}

/**
 * Adapta o modelo do PDF para a página web em páginas (slides responsivos):
 * reaproveita a mesma ordem e paginação do PDF (capa → sumário → catálogo),
 * com o sumário apontando para o slide onde cada categoria começa.
 */
export function buildWebCardModel(record: Parameters<typeof buildCardRenderModel>[0], assetUrls: Record<string, string> = {}): WebCardModel {
  const model = buildCardRenderModel(record, assetUrls);

  const slides: WebSlide[] = model.pages.map((page, index) => {
    if (page.kind === 'cover') return { kind: 'cover', id: 'wc-pagina-capa' };
    if (page.kind === 'index') {
      return { kind: 'index', id: 'wc-pagina-sumario', title: page.title, subtitle: page.subtitle, entries: [] };
    }
    return {
      kind: 'catalog',
      id: `wc-pagina-${index + 1}`,
      anchorId: page.anchorId,
      sections: page.sections.map((section) => ({
        categoryId: section.categoryId,
        name: section.name,
        continuation: section.continuation,
        items: section.items,
      })),
    };
  });

  const categoryMap = new Map<string, WebCategory>();
  const itemCounts = new Map<string, number>();
  slides.forEach((slide, slideIndex) => {
    if (slide.kind !== 'catalog') return;
    for (const section of slide.sections) {
      itemCounts.set(section.categoryId, (itemCounts.get(section.categoryId) ?? 0) + section.items.length);
      if (!categoryMap.has(section.categoryId)) {
        categoryMap.set(section.categoryId, {
          id: section.categoryId,
          anchor: webCategoryAnchor(section.categoryId),
          name: section.name,
          itemCount: 0,
          slideIndex,
        });
      }
    }
  });
  for (const category of categoryMap.values()) category.itemCount = itemCounts.get(category.id) ?? 0;

  const indexSlide = slides.find((slide): slide is WebIndexSlide => slide.kind === 'index');
  if (indexSlide && model.indexPage) {
    indexSlide.entries = model.indexPage.entries.map((entry) => ({
      categoryId: entry.categoryId,
      name: entry.name,
      itemCount: entry.itemCount,
      slideIndex: categoryMap.get(entry.categoryId)?.slideIndex ?? slides.length - 1,
    }));
  }

  const firstCatalog = slides.findIndex((slide) => slide.kind === 'catalog');
  const indexSlideIndex = slides.findIndex((slide) => slide.kind === 'index');
  const hasCatalog = firstCatalog !== -1;
  const catalogTitle =
    model.indexPage?.title ?? model.catalogPages[0]?.catalogTitle ?? (record.content.catalog.title.trim() || 'Catálogo');
  const catalogCta = hasCatalog
    ? { label: catalogCtaLabel(catalogTitle), targetSlide: indexSlideIndex !== -1 ? indexSlideIndex : firstCatalog }
    : null;

  return {
    cover: model.cover,
    slides,
    categories: [...categoryMap.values()],
    hasCatalog,
    catalogTitle,
    catalogCta,
    textScale: model.textScale,
  };
}
