import { anchorId } from '@/features/cards/format';
import type { CardRecord } from '@/features/cards/schema';
import type { TextScale } from '@/features/cards/schema';
import { buildCardRenderModel, catalogCtaLabel } from '@/templates/render-model';
import type { CatalogRenderItem, CoverModel } from '@/templates/types';

export interface WebCategory {
  id: string;
  /** Âncora DOM da seção (usada pelos chips e pelo CTA "Ver menu/serviços"). */
  anchor: string;
  name: string;
  items: CatalogRenderItem[];
}

export interface WebCardModel {
  cover: CoverModel;
  categories: WebCategory[];
  hasCatalog: boolean;
  catalogTitle: string;
  catalogCta: { href: '#catalogo'; label: string } | null;
  textScale: TextScale;
}

export function webCategoryAnchor(categoryId: string): string {
  return `wc-cat-${anchorId(categoryId)}`;
}

/**
 * Adapta o modelo do PDF para a página web: mesmos links resolvidos, preços e imagens,
 * mas com uma seção por categoria (sem a paginação do PDF) e CTA de catálogo em âncora.
 */
export function buildWebCardModel(record: CardRecord, assetUrls: Record<string, string> = {}): WebCardModel {
  const model = buildCardRenderModel(record, assetUrls);
  const byCategory = new Map<string, WebCategory>();

  for (const page of model.catalogPages) {
    for (const section of page.sections) {
      let category = byCategory.get(section.categoryId);
      if (!category) {
        category = { id: section.categoryId, anchor: webCategoryAnchor(section.categoryId), name: section.name, items: [] };
        byCategory.set(section.categoryId, category);
      }
      category.items.push(...section.items);
    }
  }

  const categories = [...byCategory.values()];
  const hasCatalog = categories.length > 0;
  const catalogTitle =
    model.indexPage?.title ??
    model.catalogPages[0]?.catalogTitle ??
    (record.content.catalog.title.trim() || 'Catálogo');

  return {
    cover: model.cover,
    categories,
    hasCatalog,
    catalogTitle,
    catalogCta: hasCatalog ? { href: '#catalogo', label: catalogCtaLabel(catalogTitle) } : null,
    textScale: model.textScale,
  };
}
