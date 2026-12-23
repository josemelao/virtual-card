import type { CoverDensity } from '../cover-density';

/** Modelos desenhados para grade de ações em 2 colunas (os demais são de coluna única). */
export const ACTION_GRID_FAMILIES = ['apetite', 'pulso', 'cuidado', 'atelie', 'rota-movel'] as const;
export type ActionGridFamily = (typeof ACTION_GRID_FAMILIES)[number];

export function supportsActionColumns(familyKey: string): boolean {
  return (ACTION_GRID_FAMILIES as readonly string[]).includes(familyKey);
}

interface ActionGridLayout {
  /** Largura útil da capa (1080 - paddings laterais). */
  contentWidth: number;
  /** Espaço entre colunas no estado normal (o compacto usa 7px, então é conservador). */
  gap: number;
  /** Espaço interno entre ícone e rótulo no modo 2 colunas (chrome enxuto). */
  innerGap: number;
  /** Padding horizontal do botão no modo 2 colunas (chrome enxuto). */
  padX: number;
  /** Largura do ícone no modo 2 colunas. */
  icon: number;
  /** Largura da seta (0 = seta oculta no modo 2 colunas). */
  arrow: number;
  /** Tamanho base do rótulo em px no preset Amplo. */
  baseFont: number;
  /** Peso base do rótulo. */
  baseWeight: number;
}

const FAMILY_LAYOUT: Record<ActionGridFamily, ActionGridLayout> = {
  apetite: { contentWidth: 952, gap: 8, innerGap: 8, padX: 10, icon: 36, arrow: 18, baseFont: 30, baseWeight: 700 },
  pulso: { contentWidth: 952, gap: 12, innerGap: 8, padX: 10, icon: 32, arrow: 0, baseFont: 33, baseWeight: 600 },
  cuidado: { contentWidth: 952, gap: 11, innerGap: 8, padX: 10, icon: 32, arrow: 0, baseFont: 33, baseWeight: 600 },
  atelie: { contentWidth: 940, gap: 11, innerGap: 8, padX: 10, icon: 32, arrow: 0, baseFont: 33, baseWeight: 600 },
  'rota-movel': { contentWidth: 952, gap: 12, innerGap: 8, padX: 10, icon: 32, arrow: 0, baseFont: 33, baseWeight: 800 },
};

/** Fatores médios de largura por caractere (em em) para as fontes de corpo usadas nas capas. */
const BODY_FONT_FACTORS: Record<string, number> = {
  manrope: 0.6,
  sora: 0.65,
  'plus jakarta sans': 0.57,
};
const DEFAULT_BODY_FONT_FACTOR = 0.65;

function normalizeFont(font: string | undefined): string {
  return (font ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function labelWidthFactor(bodyFont: string | undefined, weight: number): number {
  const base = BODY_FONT_FACTORS[normalizeFont(bodyFont)] ?? DEFAULT_BODY_FONT_FACTOR;
  return base + (weight >= 800 ? 0.03 : weight >= 700 ? 0.015 : 0);
}

/** Largura estimada (conservadora) do rótulo em uma linha, com folga de 6px. */
export function estimateActionLabelWidth(label: string, bodyFont: string | undefined, weight: number, fontSizePx: number): number {
  const text = label.trim();
  if (!text) return 0;
  return Math.ceil(text.length * labelWidthFactor(bodyFont, weight) * fontSizePx + 6);
}

/** Largura disponível para o rótulo dentro de uma meia-célula da grade. */
export function halfCellLabelWidth(family: ActionGridFamily): number {
  const layout = FAMILY_LAYOUT[family];
  const cell = (layout.contentWidth - layout.gap) / 2;
  const gaps = layout.arrow > 0 ? layout.innerGap * 2 : layout.innerGap;
  return cell - layout.padX * 2 - layout.icon - layout.arrow - gaps;
}

export interface ActionGridInput {
  family: ActionGridFamily;
  /** Preferência do usuário/cartão (null = padrão do modelo). */
  columns: 1 | 2 | null | undefined;
  actions: readonly { label: string }[];
  hasCatalog: boolean;
  density: CoverDensity;
  /** Escala efetiva da capa (já com o ajuste de densidade e piso 1x). */
  textScale: number;
  bodyFont?: string;
}

export interface ActionGridPlan {
  singleColumn: boolean;
  /** Índices (entre as ações rápidas) que ocupam a linha inteira. */
  wideQuickIndexes: number[];
}

/**
 * Regra única de grade para os 5 modelos de 2 colunas:
 * - ações rápidas em pares, na ordem;
 * - se a quantidade de rápidas for ímpar, só a última rápida ocupa a linha inteira;
 * - catálogo sempre ocupa a linha inteira (tratado no JSX de cada família);
 * - em `packed`, em 1 coluna escolhida pelo usuário ou quando algum rótulo que
 *   ficaria em meia-célula não cabe em 1 linha no tamanho de fonte efetivo,
 *   o cartão inteiro usa 1 coluna (sem fonte menor e sem quebra no rótulo).
 * Assim nunca sobra célula vazia na grade.
 */
export function planActionGrid(input: ActionGridInput): ActionGridPlan {
  const quick = input.actions;
  const total = quick.length + (input.hasCatalog ? 1 : 0);
  if (total === 0) return { singleColumn: false, wideQuickIndexes: [] };

  const requestedColumns = input.columns === 1 ? 1 : 2;
  const layout = FAMILY_LAYOUT[input.family];
  let singleColumn = requestedColumns === 1 || total === 1 || input.density === 'packed';

  if (!singleColumn) {
    const paired = Math.floor(quick.length / 2) * 2;
    const available = halfCellLabelWidth(input.family);
    const fontPx = layout.baseFont * input.textScale;
    for (let index = 0; index < paired; index += 1) {
      const width = estimateActionLabelWidth(quick[index].label, input.bodyFont, layout.baseWeight, fontPx);
      if (width > available) {
        singleColumn = true;
        break;
      }
    }
  }

  const wideQuickIndexes: number[] = [];
  if (!singleColumn && quick.length % 2 === 1) wideQuickIndexes.push(quick.length - 1);
  return { singleColumn, wideQuickIndexes };
}
