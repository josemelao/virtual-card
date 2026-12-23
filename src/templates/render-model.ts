import { anchorId, formatPrice } from '@/features/cards/format';
import {
  buildItemWhatsAppMessage,
  buildMapsHref,
  buildWhatsAppHref,
  normalizeBrPhone,
  normalizeHttpUrl,
  resolveQuickAction,
} from '@/features/cards/links';
import { actionKey, LIMITS, type CardRecord } from '@/features/cards/schema';
import { computeCoverDensity, densityTextScale } from './cover-density';
import { resolveModelTexts } from './model-texts';
import { CATALOG_INDEX_ANCHOR, planCatalog } from './planner';
import { getFinishDefinition } from './registry';
import type {
  CardPageModel,
  CardRenderModel,
  CatalogPageModel,
  CatalogRenderItem,
  CoverModel,
  IndexPageModel,
  RenderAction,
} from './types';

const CONNECTORS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', '&', 'the', 'of']);

export function getMonogram(businessName: string): string {
  const words = businessName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CB';
  const meaningful = words.filter((word) => !CONNECTORS.has(word.toLowerCase()));
  const source = meaningful.length > 0 ? meaningful : words;
  const clean = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  if (source.length === 1) {
    return Array.from(clean(source[0])).slice(0, 2).join('');
  }
  return Array.from(clean(source[0]))[0] + Array.from(clean(source[1]))[0];
}

export function catalogCtaLabel(catalogTitle: string): string {
  const title = catalogTitle.trim();
  if (!title) return 'Ver catálogo';
  return `Ver ${title.toLocaleLowerCase('pt-BR')}`;
}

export function displayBusinessName(businessName: string): string {
  const name = businessName.trim();
  return name || 'Seu negócio';
}

export function buildCoverModel(
  record: Pick<CardRecord, 'content' | 'familyKey'>,
  assetUrls: Record<string, string>,
  catalogCta: CoverModel['catalogCta'],
): CoverModel {
  const { content } = record;
  const actions: RenderAction[] = [];

  for (const action of content.actions) {
    if (!action.enabled) continue;
    const resolved = resolveQuickAction(action, content);
    if (resolved.ok) {
      actions.push({ key: actionKey(action), type: resolved.type, label: resolved.label, href: resolved.href });
    }
    if (actions.length >= LIMITS.maxActions) break;
  }

  const address = content.address.trim();
  let addressHref: string | null = null;
  if (address) {
    const maps = normalizeHttpUrl(buildMapsHref(address));
    addressHref = maps.ok ? maps.href : null;
  }

  const businessName = displayBusinessName(content.businessName);
  const description = content.description.trim();
  const density = computeCoverDensity({
    businessName,
    categoryLabel: content.categoryLabel.trim(),
    description,
    hours: content.hours.trim(),
    address: content.address.trim(),
    notes: content.notes.trim(),
    actionCount: actions.length,
    hasCatalogCta: Boolean(catalogCta),
    textScale: content.textScale,
  });

  return {
    businessName,
    categoryLabel: content.categoryLabel.trim(),
    description,
    signature: content.signature,
    modelTexts: resolveModelTexts(record.familyKey, content.modelTexts),
    density,
    densityTextScale: densityTextScale(density, content.textScale),
    monogram: getMonogram(content.businessName),
    logoSrc: content.logo ? assetUrls[content.logo.path] ?? null : null,
    coverPhotoSrc: content.coverPhoto ? assetUrls[content.coverPhoto.path] ?? null : null,
    coverPhotoFocus: {
      x: content.coverPhotoFocusX,
      y: content.coverPhotoFocusY,
      zoom: content.coverPhotoZoom,
    },
    actionColumns: content.actionColumns,
    actions,
    catalogCta,
    hours: content.hours.trim(),
    address,
    addressHref,
    notes: content.notes.trim(),
  };
}

/** Monta tudo que as famílias precisam para desenhar as páginas, já com URLs e links resolvidos. */
export function buildCardRenderModel(record: CardRecord, assetUrls: Record<string, string> = {}): CardRenderModel {
  const { content } = record;

  const finishTokens = getFinishDefinition(record.familyKey, record.finishKey);
  const catalogPlan = content.catalog.enabled
    ? planCatalog(content.catalog, content.textScale, finishTokens.catalogVariant, {
        headingFont: finishTokens.fonts.heading,
        headingWeight: finishTokens.headingWeight,
        bodyFont: finishTokens.fonts.body,
        bodyWeight: finishTokens.bodyWeight,
      })
    : null;
  const hasCatalog = Boolean(catalogPlan && catalogPlan.pages.length > 0);

  const coverCta = hasCatalog && catalogPlan?.coverTargetAnchor
    ? { href: `#${catalogPlan.coverTargetAnchor}`, label: catalogCtaLabel(content.catalog.title) }
    : null;

  const cover = buildCoverModel(record, assetUrls, coverCta);

  const catalogPages: CatalogPageModel[] = [];
  const indexPages: IndexPageModel[] = [];

  const whatsappAction = content.actions.find((action) => action.type === 'whatsapp');
  const whatsapp = whatsappAction ? normalizeBrPhone(whatsappAction.value) : ({ ok: false } as const);

  if (hasCatalog && catalogPlan) {
    const catalogModelPages: Omit<CatalogPageModel, 'pageNumber' | 'totalPages'>[] = catalogPlan.pages.map((planned) => ({
      kind: 'catalog',
      anchorId: planned.anchorId,
      catalogTitle: content.catalog.title.trim() || 'Catálogo',
      storeName: cover.businessName,
      monogram: cover.monogram,
      logoSrc: cover.logoSrc,
      sections: planned.sections.map((section) => ({
        categoryId: section.categoryId,
        name: section.name.trim() || 'Categoria',
        anchorId: section.anchorId,
        continuation: section.continuation,
        items: section.items.map<CatalogRenderItem>((item) => {
          const photoSrc = item.photo ? assetUrls[item.photo.path] ?? null : null;
          let orderHref: string | null = null;
          if (item.action && whatsapp.ok) {
            orderHref = buildWhatsAppHref(
              whatsapp.digits,
              buildItemWhatsAppMessage({ businessName: content.businessName, verb: content.catalog.verb, item }),
            );
          }
          return {
            id: item.id,
            name: item.name.trim() || 'Novo item',
            description: item.description.trim(),
            price: item.priceCents !== null ? formatPrice(item.priceCents) : null,
            photoSrc,
            orderHref,
            orderLabel: catalogPlan ? (content.catalog.verb === 'pedir' ? 'Pedir' : 'Agendar') : null,
          };
        }),
      })),
    }));

    const buildIndex = (): Omit<IndexPageModel, 'pageNumber' | 'totalPages'> => ({
      kind: 'index',
      anchorId: CATALOG_INDEX_ANCHOR,
      title: content.catalog.title.trim() || 'Catálogo',
      kicker: 'Catálogo',
      subtitle: 'Escolha uma categoria para ir direto ao que você procura.',
      storeName: cover.businessName,
      monogram: cover.monogram,
      logoSrc: cover.logoSrc,
      entries: catalogPlan.indexEntries,
    });

    if (catalogPlan.hasIndex) indexPages.push({ ...buildIndex(), pageNumber: 0, totalPages: 0 });
    for (const page of catalogModelPages) catalogPages.push({ ...page, pageNumber: 0, totalPages: 0 });
  }

  // Monta a ordem final: capa, [sumário], páginas de catálogo.
  const rawPages: CardPageModel[] = [
    { kind: 'cover', anchorId: 'capa', pageNumber: 1, totalPages: 0 },
    ...indexPages,
    ...catalogPages,
  ];
  const totalPages = rawPages.length;
  if (totalPages > LIMITS.maxPdfPages) {
    throw new Error('PDF_PAGE_LIMIT');
  }
  const pages = rawPages.map((page) => ({ ...page, pageNumber: page.pageNumber === 0 ? rawPages.indexOf(page) + 1 : 1, totalPages })) as CardPageModel[];

  // numerações definitivas (1-based na ordem final)
  pages.forEach((page, index) => {
    page.pageNumber = index + 1;
    page.totalPages = totalPages;
  });

  return {
    familyKey: record.familyKey,
    finishKey: record.finishKey,
    segment: record.segment,
    textScale: content.textScale,
    cover,
    pages,
    totalPages,
    indexPage: pages.find((page): page is IndexPageModel => page.kind === 'index') ?? null,
    catalogPages: pages.filter((page): page is CatalogPageModel => page.kind === 'catalog'),
  };
}

/** Caminho seguro para âncoras de itens (não usado como link, mas útil em testes). */
export function categoryDomId(categoryId: string): string {
  return `cat-${anchorId(categoryId)}`;
}
