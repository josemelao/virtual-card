import { formatPrice } from '@/features/cards/format';
import type { CatalogItem, TextScale } from '@/features/cards/schema';
import type { CatalogVariant } from './types';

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
  headerHeight: 160,
  /** Altura reservada para o rodapé (marca + numeração). */
  footerHeight: 56,
  /** Respiro entre o cabeçalho e a primeira seção. */
  gapAfterHeader: 24,
  gapBeforeFooter: 16,
  /** Avanço vertical de cada bloco (inclui os espaçamentos internos). */
  categoryHeaderHeight: 92,
  continuationHeaderHeight: 56,
  /** Altura útil para seções + itens. Derivada: 1920 - 72 - 160 - 24 - 16 - 56 - 56 = 1536. */
  contentHeight: 1920 - 72 - 160 - 24 - 16 - 56 - 56,
  /** Índice: até 6 entradas cabem com folga em uma página. */
  indexEntryHeight: 150,
} as const;

export type CatalogGrid = { [K in keyof typeof CATALOG_GRID]: number };

/** Fatores da escala própria do catálogo (mais contida que a escala dos textos da capa). */
export const CATALOG_SCALE_FACTORS: Record<TextScale, number> = {
  amplo: 1,
  maior: 1.06,
  maximo: 1.12,
};

/**
 * Métricas para estimar a altura REAL de cada item do catálogo (o CSS não usa mais altura fixa).
 * Valores conservadores: largura média de caractere maior que a real e coluna lateral sempre
 * reservada no máximo (260px), então a estimativa nunca fica abaixo do que o Chromium renderiza.
 */
interface CatalogVariantMetrics {
  /** Padding horizontal + bordas consumidos da largura da linha (936px). */
  padX: number;
  /** Padding vertical + bordas consumidos da altura do item. */
  padY: number;
  /** Respiro entre foto e conteúdo. */
  gapPhoto: number;
  /** Respiro entre coluna de texto e coluna lateral (preço/CTA). */
  gapMain: number;
  /** Respiro horizontal extra entre os elementos (cards tem padding próprio). */
  extraBottom: number;
  nameFont: number;
  nameLineHeight: number;
  nameCharWidth: number;
  priceFont: number;
  pricePadY: number;
}

const CATALOG_CONTENT_WIDTH = PAGE.width - PAGE.paddingX * 2; // 936
const SIDE_RESERVED = 260; // max-width da coluna de preço/CTA
const PHOTO_SIZE = 88;
const PHOTO_GAP_MAIN = 10;
const CTA_HEIGHT = 52;
const CTA_GAP = 8;
const DESC_FONT = 32;
const DESC_LINE_HEIGHT = 1.28;
/**
 * Largura média conservadora para descrição: cobre fonte de corpo larga (Sora) em caixa alta,
 * que é o pior caso real (uma descrição de 124 caracteres ocupa 6 linhas a 1,12× de escala).
 */
const DESC_CHAR_WIDTH = 0.7;
/** Nome do item: até 3 linhas (48 caracteres em caixa alta e fonte larga podem exigir a 3ª linha). */
const MAX_NAME_LINES = 3;
const MAX_DESC_LINES = 7;
/** Margem de segurança por item para arredondamentos de linha/borda do navegador. */
const SAFETY = 4;

const VARIANT_METRICS: Record<CatalogVariant, CatalogVariantMetrics> = {
  linen: {
    padX: 0,
    padY: 20 + 1.5,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 36,
    nameLineHeight: 1.1,
    nameCharWidth: 0.68,
    priceFont: 34,
    pricePadY: 0,
  },
  menu: {
    padX: 0,
    padY: 20 + 1.5,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 38,
    nameLineHeight: 1.05,
    nameCharWidth: 0.68,
    priceFont: 36,
    pricePadY: 0,
  },
  cards: {
    padX: 28 + 3, // padding 14px de cada lado + borda 1.5px de cada lado
    padY: 20 + 3,
    gapPhoto: 12,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 10, // margin-bottom entre cartões (inclusive o último da seção)
    nameFont: 35,
    nameLineHeight: 1.1,
    nameCharWidth: 0.68,
    priceFont: 34,
    pricePadY: 0,
  },
  bold: {
    padX: 20, // padding-left da barra lateral
    padY: 20,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 34,
    nameLineHeight: 1.15,
    nameCharWidth: 0.7, // corpo em caixa alta e peso 800 é mais largo
    priceFont: 30,
    pricePadY: 12,
  },
};

/**
 * Estima a altura ocupada por um item do catálogo (incluindo padding, bordas e margem),
 * com base no texto real, na presença de foto, no preset e na variante visual.
 */
export function estimateCatalogItemHeight(
  item: Pick<CatalogItem, 'name' | 'description' | 'priceCents' | 'photo'>,
  scale: TextScale | undefined,
  variant: CatalogVariant,
): number {
  const metrics = VARIANT_METRICS[variant] ?? VARIANT_METRICS.linen;
  const factor = CATALOG_SCALE_FACTORS[scale ?? 'amplo'] ?? 1;
  const hasPhoto = Boolean(item.photo);
  const leftWidth = Math.max(
    180,
    CATALOG_CONTENT_WIDTH - metrics.padX - (hasPhoto ? PHOTO_SIZE + metrics.gapPhoto : 0) - SIDE_RESERVED - metrics.gapMain,
  );

  const nameText = item.name.trim();
  const nameFontPx = metrics.nameFont * factor;
  const nameLines = Math.min(
    MAX_NAME_LINES,
    Math.max(1, Math.ceil((Math.max(1, nameText.length) * metrics.nameCharWidth * nameFontPx) / leftWidth)),
  );
  const nameHeight = nameLines * nameFontPx * metrics.nameLineHeight;

  const descText = item.description.trim();
  const descFontPx = DESC_FONT * factor;
  const descLines = descText
    ? Math.min(MAX_DESC_LINES, Math.max(1, Math.ceil((descText.length * DESC_CHAR_WIDTH * descFontPx) / leftWidth)))
    : 0;
  const descHeight = descLines > 0 ? 4 + descLines * descFontPx * DESC_LINE_HEIGHT : 0;
  const leftHeight = nameHeight + descHeight;

  // A coluna lateral (preço + botão) é sempre reservada de forma conservadora,
  // mesmo quando o cartão ainda não tem WhatsApp válido para gerar o link do pedido.
  const priceText = item.priceCents !== null ? formatPrice(item.priceCents) : '';
  const priceHeight = priceText ? metrics.priceFont * Math.max(1, priceText.length / 13) * factor + metrics.pricePadY : 0;
  const sideHeight = CTA_HEIGHT + (priceHeight > 0 ? priceHeight + CTA_GAP : 0);

  const contentHeight = Math.max(leftHeight, sideHeight, hasPhoto ? PHOTO_SIZE : 0);
  return Math.ceil(contentHeight + metrics.padY + metrics.extraBottom) + SAFETY;
}
