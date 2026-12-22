import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { brand } from '@/config/brand';
import { themeTokens } from '@/config/theme';

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

describe('identidade visual — tokens', () => {
  it('mantém os pares de texto/botão com contraste WCAG AA/AAA', () => {
    const t = themeTokens;
    const checks: [string, string, string, number][] = [
      ['tinta sobre papel', t.ink, t.paper, 7],
      ['tinta sobre superfície', t.ink, t.surface, 7],
      ['texto suave sobre papel', t.muted, t.paper, 4.5],
      ['texto suave sobre superfície', t.muted, t.surface, 4.5],
      ['papel sobre verde tinta', t.paper, t.accent, 4.5],
      ['papel sobre verde forte', t.paper, t.accentStrong, 4.5],
      ['papel sobre vermelhão', t.paper, t.vermilion, 4.5],
      ['branco sobre vermelhão', '#FFFFFF', t.vermilion, 4.5],
      ['tinta sobre sol', t.ink, t.sun, 7],
      ['vermelhão sobre papel', t.vermilion, t.paper, 4.5],
      ['vermelhão sobre superfície', t.vermilion, t.surface, 4.5],
    ];
    const failures = checks
      .filter(([, fg, bg, min]) => contrast(fg, bg) < min)
      .map(([label, fg, bg, min]) => `${label}: ${contrast(fg, bg).toFixed(2)}:1 < ${min}:1`);
    expect(failures).toEqual([]);
  });

  it('espelha os tokens no CSS global e mantém a marca', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8');
    for (const [name, value] of Object.entries(themeTokens)) {
      const kebab = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      expect(css.toLowerCase(), `--color-${kebab}`).toContain(`--color-${kebab}: ${value.toLowerCase()}`);
    }
    expect(brand.name).toBe('Cartão do Bairro');
    expect(brand.supportEmail).toContain('@');
  });

  it('usa Manrope como fonte padrão e remove Inter', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8');
    const fonts = readFileSync(join(process.cwd(), 'src', 'app', 'fonts.css'), 'utf8');
    expect(css).toContain('--font-sans: "Manrope"');
    expect(css).toContain('--font-display: "Fraunces"');
    expect(fonts).not.toContain('font-family: "Inter"');
  });
});
