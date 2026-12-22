import { describe, expect, it } from 'vitest';
import { FINISH_TOKENS } from '@/templates/registry';
import { accessibleAccentText } from '@/templates/finish';

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

const TEXT = 4.5;

describe('contraste dos acabamentos (WCAG AA para texto)', () => {
  it('botões primários, textos e rótulos têm contraste suficiente em todos os 72 acabamentos', () => {
    const failures: string[] = [];
    for (const [familyKey, finishes] of Object.entries(FINISH_TOKENS)) {
      for (const finish of finishes) {
        const p = finish.palette;
        const id = `${familyKey}:${finish.key}`;
        const checks: [string, string, string][] = [
          ['primário (accent/accentInk)', p.accent, p.accentInk],
          ['destaque (highlight/highlightInk)', p.highlight, p.highlightInk],
          ['tinta sobre fundo', p.ink, p.bg],
          ['tinta sobre superfície', p.ink, p.surface],
          ['tinta suave sobre fundo', p.inkSoft, p.bg],
          ['tinta suave sobre superfície', p.inkSoft, p.surface],
          ['texto atenuado sobre fundo', p.muted, p.bg],
          ['texto atenuado sobre superfície', p.muted, p.surface],
          ['texto do fundo sobre tinta (inverso)', p.bg, p.ink],
        ];
        for (const [label, fg, bg] of checks) {
          const ratio = contrast(fg, bg);
          if (ratio < TEXT) failures.push(`${id} · ${label}: ${ratio.toFixed(2)}:1 (${fg} sobre ${bg})`);
        }
      }
    }
    expect(failures, `${failures.length} par(es) abaixo de ${TEXT}:1:\n${failures.join('\n')}`).toEqual([]);
  });

  it('a cor de destaque para textos grandes/ícones mantém ao menos 3:1 em todos os 72 acabamentos', () => {
    const failures: string[] = [];
    for (const [familyKey, finishes] of Object.entries(FINISH_TOKENS)) {
      for (const finish of finishes) {
        const p = finish.palette;
        const id = `${familyKey}:${finish.key}`;
        const accentText = accessibleAccentText(p);
        const checks: [string, string][] = [
          ['fundo', p.bg],
          ['fundo alternativo', p.bgAlt],
          ['superfície', p.surface],
          ['accent-soft', p.accentSoft],
        ];
        for (const [label, bg] of checks) {
          const ratio = contrast(accentText, bg);
          if (ratio < 3) failures.push(`${id} · accent-text sobre ${label}: ${ratio.toFixed(2)}:1 (${accentText} sobre ${bg})`);
        }
      }
    }
    expect(failures, `${failures.length} par(es) abaixo de 3:1:\n${failures.join('\n')}`).toEqual([]);
  });
});
