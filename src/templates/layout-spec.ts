import { formatPrice } from '@/features/cards/format';
import type { CatalogItem, TextScale } from '@/features/cards/schema';
import { fontHasKerning, measureTextPx } from './font-metrics';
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
  /** Respiro antes do rodapé. */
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

/** Contexto opcional para calibrar a estimativa pela tipografia/verbo do acabamento. */
export interface CatalogEstimateContext {
  headingFont?: string;
  headingWeight?: number;
  bodyFont?: string;
  bodyWeight?: number;
  verb?: 'pedir' | 'agendar';
}

interface FontCharFactors {
  /** Largura média por caractere (em em) para texto em caixa mista. */
  mixed: number;
  /** Largura média por caractere (em em) para texto em caixa alta. */
  caps: number;
}

/**
 * Larguras médias conservadoras medidas nas fontes reais do catálogo (com folga para
 * quebras de linha por palavra e arredondamentos). Cobre o pior caso real: Sora em caixa alta.
 */
const BODY_FONT_FACTORS: Record<string, FontCharFactors> = {
  manrope: { mixed: 0.58, caps: 0.66 },
  sora: { mixed: 0.64, caps: 0.8 },
  'plus jakarta sans': { mixed: 0.6, caps: 0.69 },
};
const HEADING_FONT_FACTORS: Record<string, FontCharFactors> = {
  'baloo 2': { mixed: 0.53, caps: 0.56 },
  fraunces: { mixed: 0.56, caps: 0.68 },
  manrope: { mixed: 0.6, caps: 0.65 },
  sora: { mixed: 0.64, caps: 0.7 },
  fredoka: { mixed: 0.55, caps: 0.61 },
  'playfair display': { mixed: 0.57, caps: 0.64 },
  'dm serif display': { mixed: 0.54, caps: 0.6 },
  'barlow condensed': { mixed: 0.45, caps: 0.45 },
  'bebas neue': { mixed: 0.41, caps: 0.39 },
};
const DEFAULT_BODY_FONT_FACTORS: FontCharFactors = { mixed: 0.62, caps: 0.72 };
const DEFAULT_HEADING_FONT_FACTORS: FontCharFactors = { mixed: 0.62, caps: 0.68 };

interface CatalogVariantMetrics {
  /** Padding horizontal + bordas consumidos da largura da linha (936px). */
  padX: number;
  /** Padding vertical + bordas consumidos da altura do item. */
  padY: number;
  /** Respiro entre foto e conteúdo. */
  gapPhoto: number;
  /** Respiro entre coluna de texto e coluna lateral (preço/CTA). */
  gapMain: number;
  /** Margem inferior do cartão (cards). */
  extraBottom: number;
  nameFont: number;
  nameLineHeight: number;
  nameFontKind: 'heading' | 'body';
  priceFont: number;
  priceFontKind: 'heading' | 'body';
  /** Padding vertical do preço (bold: 6px em cima e embaixo). */
  pricePadY: number;
  /** Padding horizontal do preço (bold: 12px de cada lado). */
  pricePadX: number;
}

const CATALOG_CONTENT_WIDTH = PAGE.width - PAGE.paddingX * 2; // 936
const SIDE_MAX_WIDTH = 260; // max-width da coluna de preço/CTA no CSS
const PHOTO_SIZE = 160;
const PHOTO_GAP_MAIN = 10;
const CTA_HEIGHT = 52;
const CTA_GAP = 12;
const CTA_FONT = 28;
// padding 18px×2 + ícone 22 + gap 8 + borda (layout arredonda 1,5px para 1px de cada lado = 2px)
const CTA_CHROME_WIDTH = 36 + 22 + 8 + 2;
const DESC_FONT = 32;
const DESC_LINE_HEIGHT = 1.28;
/**
 * Margem de segurança por item para arredondamentos de linha/borda do navegador.
 * A soma ceil + 1px por item garante que a estimativa nunca fique abaixo da altura real
 * (a altura real soma frações de linha; o ceil já sobe ≥ 0,5px por item). Valores maiores
 * faziam itens que cabiam com folga (ex.: 3 itens no estresse@Máximo) irem para a página seguinte.
 */
const SAFETY = 1;
/**
 * Ajuste de largura para fontes sem tabela de kerning (fontes de título usadas em
 * nomes/preços de algumas variantes): a soma dos glifos fica ~1,2% mais larga em
 * caixa alta com espaços; em caixa mista a soma já é levemente conservadora.
 * Fontes de corpo (Manrope, Sora, Plus Jakarta Sans, Lora) usam o kerning real medido.
 */
const CAPS_WIDTH_ADJUST = 1.012;

/**
 * `--font-heading` recebe o nome puro do acabamento ("Baloo 2") na variável CSS.
 * Sem aspas, `font-family: Baloo 2, serif` é inválido (o "2" não é identificador),
 * então o navegador herda a fonte do corpo (`.tp-page` usa var(--font-body)).
 * Apetite e Bairro caem nesse caso; o estimador precisa usar a mesma fonte efetiva.
 */
function effectiveCatalogFont(font: string | undefined, fallback: string | undefined): string | undefined {
  const normalized = (font ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  return normalized === 'baloo 2' ? fallback : font;
}
/** `.tp-item__name` tem letter-spacing -0.01em em todas as variantes. */
const NAME_LETTER_SPACING_EM = -0.01;

const VARIANT_METRICS: Record<CatalogVariant, CatalogVariantMetrics> = {
  linen: {
    padX: 0,
    padY: 20 + 1.5,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 36,
    nameLineHeight: 1.1,
    nameFontKind: 'heading',
    priceFont: 34,
    priceFontKind: 'heading',
    pricePadY: 0,
    pricePadX: 0,
  },
  menu: {
    padX: 0,
    padY: 20 + 1.5,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 38,
    nameLineHeight: 1.05,
    nameFontKind: 'heading',
    priceFont: 36,
    priceFontKind: 'heading',
    pricePadY: 0,
    pricePadX: 0,
  },
  cards: {
    padX: 28 + 3, // padding 14px de cada lado + borda 1.5px de cada lado
    padY: 20 + 3,
    gapPhoto: 12,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 10, // margin-bottom entre cartões (inclusive o último da seção)
    nameFont: 35,
    nameLineHeight: 1.1,
    nameFontKind: 'heading',
    priceFont: 34,
    priceFontKind: 'body',
    pricePadY: 0,
    pricePadX: 0,
  },
  bold: {
    padX: 20, // padding-left da barra lateral
    padY: 20,
    gapPhoto: 14,
    gapMain: PHOTO_GAP_MAIN,
    extraBottom: 0,
    nameFont: 34,
    nameLineHeight: 1.15,
    nameFontKind: 'body',
    priceFont: 30,
    priceFontKind: 'body',
    pricePadY: 12,
    pricePadX: 24,
  },
};

function normalizeFontName(font: string | undefined): string {
  return (font ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function resolveFontFactors(table: Record<string, FontCharFactors>, font: string | undefined, fallback: FontCharFactors): FontCharFactors {
  return table[normalizeFontName(font)] ?? fallback;
}

/** Proporção de letras maiúsculas no texto (para escolher a largura de caixa alta vs. mista). */
function uppercaseRatio(text: string): number {
  const letters = Array.from(text).filter((ch) => /\p{L}/u.test(ch));
  if (letters.length === 0) return 0;
  const upper = letters.filter((ch) => ch === ch.toUpperCase() && ch !== ch.toLowerCase()).length;
  return upper / letters.length;
}

function charWidthForText(text: string, factors: FontCharFactors): number {
  return uppercaseRatio(text) > 0.6 ? factors.caps : factors.mixed;
}

/**
 * Largura de uma linha de texto em px: usa as tabelas reais das fontes (font-metrics)
 * quando a fonte é conhecida; senão cai nos fatores médios conservadores antigos.
 */
function lineWidth(
  text: string,
  font: string | undefined,
  weight: number,
  fontPx: number,
  letterSpacingEm: number,
  fallbackFactors: FontCharFactors,
  uppercaseAware = true,
): number {
  const measured = measureTextPx(font, weight, text, fontPx, letterSpacingEm);
  if (measured !== null) {
    const adjust =
      !fontHasKerning(font) && uppercaseAware && uppercaseRatio(text) > 0.6 ? CAPS_WIDTH_ADJUST : 1;
    return Math.max(0, measured * adjust);
  }
  const factor = uppercaseAware ? charWidthForText(text, fallbackFactors) : fallbackFactors.mixed;
  return text.length * factor * fontPx;
}

/** Simula a quebra de linha por palavra (greedy, como o navegador) e devolve o nº de linhas. */
function countWrappedLines(cleanText: string, maxWidth: number, widthOf: (text: string) => number): number {
  if (!cleanText) return 0;
  if (maxWidth <= 0) return 1;
  const space = widthOf(' ');
  const words = cleanText.split(' ');
  let lines = 1;
  let current = 0;
  for (const word of words) {
    const wordWidth = widthOf(word);
    if (current === 0) {
      if (wordWidth <= maxWidth) {
        current = wordWidth;
      } else {
        const extra = Math.ceil(wordWidth / maxWidth);
        lines += extra - 1;
        current = wordWidth - (extra - 1) * maxWidth;
      }
    } else if (current + space + wordWidth <= maxWidth) {
      current += space + wordWidth;
    } else {
      lines += 1;
      if (wordWidth <= maxWidth) {
        current = wordWidth;
      } else {
        const extra = Math.ceil(wordWidth / maxWidth);
        lines += extra - 1;
        current = wordWidth - (extra - 1) * maxWidth;
      }
    }
  }
  return lines;
}

function estimateTextLines(
  text: string,
  maxWidth: number,
  font: string | undefined,
  weight: number,
  fontPx: number,
  letterSpacingEm: number,
  fallbackFactors: FontCharFactors,
): number {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 0;
  if (measureTextPx(font, weight, 'n', fontPx, letterSpacingEm) === null) {
    // Fonte desconhecida: mantém a média conservadora antiga.
    return Math.max(1, Math.ceil((clean.length * charWidthForText(clean, fallbackFactors) * fontPx) / maxWidth));
  }
  return Math.max(1, countWrappedLines(clean, maxWidth, (part) => lineWidth(part, font, weight, fontPx, letterSpacingEm, fallbackFactors)));
}

function priceWeightFor(variant: CatalogVariant, headingWeight: number): number {
  if (variant === 'cards' || variant === 'bold') return 800;
  if (variant === 'menu') return headingWeight;
  return 700;
}

/**
 * Estima a altura ocupada por um item do catálogo (incluindo padding, bordas e margem),
 * com base no texto real, na presença de foto, no preset, na variante visual, na fonte
 * do acabamento e no verbo do CTA (Pedir/Agendar). A coluna lateral é calculada a partir
 * do preço e do botão reais (limitada a 260px), liberando espaço para o texto quando cabe.
 * As quebras de linha são simuladas (palavra a palavra) com as larguras reais dos glifos,
 * para o planejador não quebrar página deixando vão nem cortar conteúdo.
 */
export function estimateCatalogItemHeight(
  item: Pick<CatalogItem, 'name' | 'description' | 'priceCents' | 'photo'>,
  scale: TextScale | undefined,
  variant: CatalogVariant,
  context: CatalogEstimateContext = {},
): number {
  const metrics = VARIANT_METRICS[variant] ?? VARIANT_METRICS.linen;
  const factor = CATALOG_SCALE_FACTORS[scale ?? 'amplo'] ?? 1;
  const headingWeight = context.headingWeight ?? 700;
  const headingFont = effectiveCatalogFont(context.headingFont, context.bodyFont);
  const headingFactors = resolveFontFactors(HEADING_FONT_FACTORS, headingFont, DEFAULT_HEADING_FONT_FACTORS);
  const bodyFactors = resolveFontFactors(BODY_FONT_FACTORS, context.bodyFont, DEFAULT_BODY_FONT_FACTORS);
  const hasPhoto = Boolean(item.photo);

  // Coluna lateral: baseada no preço formatado e no CTA ("Pedir"/"Agendar") reais,
  // limitada ao mesmo max-width de 260px do CSS. O botão é sempre reservado (mesmo sem WhatsApp válido).
  const priceText = item.priceCents !== null ? formatPrice(item.priceCents) : '';
  const priceFontPx = metrics.priceFont * factor;
  const priceFont = metrics.priceFontKind === 'heading' ? headingFont : context.bodyFont;
  const priceFactors = metrics.priceFontKind === 'heading' ? headingFactors : bodyFactors;
  const priceWidth = priceText
    ? Math.min(
        SIDE_MAX_WIDTH,
        lineWidth(priceText, priceFont, priceWeightFor(variant, headingWeight), priceFontPx, 0, priceFactors, false) + metrics.pricePadX,
      )
    : 0;
  const ctaLabel = (context.verb ?? 'agendar') === 'pedir' ? 'Pedir' : 'Agendar';
  const ctaWidth = Math.min(
    SIDE_MAX_WIDTH,
    lineWidth(ctaLabel, context.bodyFont, 700, CTA_FONT * factor, 0, bodyFactors, false) + CTA_CHROME_WIDTH,
  );
  const sideWidth = Math.min(SIDE_MAX_WIDTH, Math.max(priceWidth, ctaWidth));

  const leftWidth = Math.max(
    180,
    CATALOG_CONTENT_WIDTH - metrics.padX - (hasPhoto ? PHOTO_SIZE + metrics.gapPhoto : 0) - sideWidth - metrics.gapMain,
  );

  const nameText = item.name.trim();
  const nameFontPx = metrics.nameFont * factor;
  const nameFont = metrics.nameFontKind === 'heading' ? headingFont : context.bodyFont;
  const nameWeight = metrics.nameFontKind === 'heading' ? headingWeight : 800;
  const nameFactors = metrics.nameFontKind === 'heading' ? headingFactors : bodyFactors;
  const nameLines = Math.max(1, estimateTextLines(nameText, leftWidth, nameFont, nameWeight, nameFontPx, NAME_LETTER_SPACING_EM, nameFactors));
  const nameHeight = nameLines * nameFontPx * metrics.nameLineHeight;

  const descText = item.description.trim();
  const descFontPx = DESC_FONT * factor;
  const descLines = estimateTextLines(descText, leftWidth, context.bodyFont, 500, descFontPx, 0, bodyFactors);
  const descHeight = descLines > 0 ? 4 + descLines * descFontPx * DESC_LINE_HEIGHT : 0;
  const leftHeight = nameHeight + descHeight;

  const priceHeight = priceText ? priceFontPx + metrics.pricePadY : 0;
  const sideHeight = CTA_HEIGHT + (priceHeight > 0 ? priceHeight + CTA_GAP : 0);

  const contentHeight = Math.max(leftHeight, sideHeight, hasPhoto ? PHOTO_SIZE : 0);
  return Math.ceil(contentHeight + metrics.padY + metrics.extraBottom) + SAFETY;
}
