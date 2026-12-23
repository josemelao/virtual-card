import type { TextScale } from '@/features/cards/schema';
import { TEXT_SCALE_FACTORS } from './text-scale';

export type CoverDensity = 'normal' | 'compact' | 'packed';

export interface CoverDensityInput {
  businessName: string;
  categoryLabel: string;
  description: string;
  hours: string;
  address: string;
  notes: string;
  actionCount: number;
  hasCatalogCta: boolean;
  textScale: TextScale;
}

/**
 * Classifica a capa em três níveis a partir do conteúdo real (não do modelo):
 * - normal: uso comum; visual atual preservado;
 * - compact: textos longos / 4–5 ações / informações extensas;
 * - packed: 5 ações + catálogo, textos no limite e/ou preset Máximo.
 * O nível controla apenas espaços, mídia e altura dos botões — nunca reduz a
 * tipografia abaixo do padrão "Amplo" dos modelos antigos.
 */
export function computeCoverDensity(input: CoverDensityInput): CoverDensity {
  let score = 0;
  if (input.textScale === 'maximo') score += 2;
  else if (input.textScale === 'maior') score += 1;

  const totalButtons = input.actionCount + (input.hasCatalogCta ? 1 : 0);
  if (totalButtons >= 6) score += 3;
  else if (totalButtons >= 5) score += 2;
  else if (totalButtons >= 4) score += 1;

  if (input.description.length >= 118) score += 2;
  else if (input.description.length > 85) score += 1;

  if (input.businessName.length > 36) score += 4;
  else if (input.businessName.length > 26) score += 1;

  const infoLength = input.hours.length + input.address.length + input.notes.length;
  if (infoLength > 260) score += 2;
  else if (infoLength > 170) score += 1;

  if (input.categoryLabel.length > 24) score += 1;

  if (score >= 7) return 'packed';
  if (score >= 4) return 'compact';
  return 'normal';
}

/**
 * Escala tipográfica efetiva da capa: no modo denso aplica no máximo ~10% de
 * redução sobre o preset, mas nunca cai abaixo de 1× (padrão Amplo).
 */
export function densityTextScale(density: CoverDensity, textScale: TextScale): number {
  const base = TEXT_SCALE_FACTORS[textScale] ?? 1;
  if (density === 'normal') return base;
  const factor = density === 'packed' ? 0.9 : 0.95;
  return Math.round(Math.max(1, base * factor) * 1000) / 1000;
}
