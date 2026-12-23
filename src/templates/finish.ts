import type { CoverModel, CssVars, FinishPalette, FinishSummary, TemplateFinish } from './types';

function toRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function toHex(rgb: [number, number, number]): string {
  return (
    '#' +
    rgb
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function mix(from: string, to: string, t: number): string {
  const a = toRgb(from);
  const b = toRgb(to);
  return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
}

/**
 * Cor de destaque legível para textos grandes/ícones (≥ 3:1 contra fundo, superfície,
 * fundo alternativo e accent-soft). O accent original continua valendo para preenchimentos
 * (botões primários), onde o par accent/accentInk já é validado em 4,5:1.
 */
export function accessibleAccentText(p: Pick<FinishPalette, 'accent' | 'bg' | 'bgAlt' | 'surface' | 'accentSoft'>): string {
  const backgrounds = [p.bg, p.bgAlt, p.surface, p.accentSoft];
  const MIN = 3.05;
  if (backgrounds.every((bg) => contrast(p.accent, bg) >= MIN)) return p.accent.toUpperCase();
  const preferred = luminance(p.bg) < 0.35 ? '#FFFFFF' : '#000000';
  const fallback = preferred === '#FFFFFF' ? '#000000' : '#FFFFFF';
  for (const target of [preferred, fallback]) {
    for (let t = 0.02; t <= 1.0001; t += 0.01) {
      const candidate = mix(p.accent, target, t);
      if (backgrounds.every((bg) => contrast(candidate, bg) >= MIN)) return candidate;
    }
  }
  return preferred;
}

/** Variáveis da capa: tokens do acabamento + escala efetiva do nível de densidade. */
export function coverCssVars(finish: TemplateFinish, cover: Pick<CoverModel, 'densityTextScale'>): CssVars {
  return {
    ...finishCssVars(finish),
    '--text-scale': cover.densityTextScale,
  };
}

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
    '--accent-text': accessibleAccentText(p),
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
