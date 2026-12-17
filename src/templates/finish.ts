import type { CssVars, FinishSummary, TemplateFinish } from './types';

/** Converte os tokens de um acabamento em variáveis CSS para a página. */
export function finishCssVars(finish: TemplateFinish): CssVars {
  const { palette: p, fonts } = finish;
  return {
    '--bg': p.bg,
    '--bg-alt': p.bgAlt,
    '--surface': p.surface,
    '--ink': p.ink,
    '--ink-soft': p.inkSoft,
    '--muted': p.muted,
    '--accent': p.accent,
    '--accent-ink': p.accentInk,
    '--accent-soft': p.accentSoft,
    '--line': p.line,
    '--highlight': p.highlight,
    '--highlight-ink': p.highlightInk,
    '--font-heading': fonts.heading,
    '--font-body': fonts.body,
    '--font-accent': fonts.accent ?? fonts.heading,
    '--fw-heading': finish.headingWeight,
    '--fw-body': finish.bodyWeight,
    '--radius': `${finish.radius}px`,
    ...finish.style,
  };
}

export function summarizeFinishes(finishes: TemplateFinish[]): FinishSummary[] {
  return finishes.map((finish) => ({ key: finish.key, name: finish.name, swatch: finish.swatch }));
}

export function findFinish(finishes: TemplateFinish[], finishKey: string): TemplateFinish {
  return finishes.find((finish) => finish.key === finishKey) ?? finishes[0];
}
