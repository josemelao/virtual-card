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
  categoryId: string;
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
  /** Capa → Sumário (quando há 2+ categorias) → uma página por categoria. */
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

export const WEB_INDEX_SUBTITLE = 'Escolha uma categoria para ir direto ao que você procura.';

/**
 * Modelo da página web: desacoplado da paginação do PDF.
 * Capa → Sumário (somente com 2+ categorias com itens) → uma página por categoria,
 * com todos os itens da categoria (sem continuações artificiais).
 */
export function buildWebCardModel(record: Parameters<typeof buildCardRenderModel>[0], assetUrls: Record<string, string> = {}): WebCardModel {
  const model = buildCardRenderModel(record, assetUrls);
  const { content } = record;
  const catalogTitle = content.catalog.title.trim() || 'Catálogo';

  // Os itens já chegam com links de WhatsApp, preço formatado e foto resolvidos pelo modelo do PDF;
  // aqui apenas reagrupamos por categoria, sem respeitar as quebras de página do PDF.
  const resolvedByCategory = new Map<string, CatalogRenderItem[]>();
  for (const page of model.catalogPages) {
    for (const section of page.sections) {
      const list = resolvedByCategory.get(section.categoryId) ?? [];
      list.push(...section.items);
      resolvedByCategory.set(section.categoryId, list);
    }
  }

  const activeCategories = content.catalog.enabled
    ? content.catalog.categories.filter((category) => category.items.length > 0)
    : [];
  const hasCatalog = activeCategories.length > 0;
  const hasIndex = activeCategories.length >= 2;

  const slides: WebSlide[] = [{ kind: 'cover', id: 'wc-pagina-capa' }];
  if (hasIndex) {
    slides.push({
      kind: 'index',
      id: 'wc-pagina-sumario',
      title: catalogTitle,
      subtitle: WEB_INDEX_SUBTITLE,
      entries: [],
    });
  }

  const categories: WebCategory[] = [];
  activeCategories.forEach((category) => {
    const slideIndex = slides.length;
    const name = category.name.trim() || 'Categoria';
    const anchor = webCategoryAnchor(category.id);
    const items = resolvedByCategory.get(category.id) ?? [];
    slides.push({
      kind: 'catalog',
      id: `wc-pagina-${slideIndex + 1}`,
      anchorId: anchor,
      categoryId: category.id,
      sections: [{ categoryId: category.id, name, continuation: false, items }],
    });
    categories.push({ id: category.id, anchor, name, itemCount: items.length, slideIndex });
  });

  const indexSlide = slides.find((slide): slide is WebIndexSlide => slide.kind === 'index');
  if (indexSlide) {
    indexSlide.entries = categories.map((category) => ({
      categoryId: category.id,
      name: category.name,
      itemCount: category.itemCount,
      slideIndex: category.slideIndex,
    }));
  }

  const catalogCta = hasCatalog ? { label: catalogCtaLabel(catalogTitle), targetSlide: 1 } : null;

  return {
    cover: model.cover,
    slides,
    categories,
    hasCatalog,
    catalogTitle,
    catalogCta,
    textScale: content.textScale,
  };
}
