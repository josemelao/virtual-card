import { describe, expect, it } from 'vitest';
import {
  ACTION_GRID_FAMILIES,
  halfCellLabelWidth,
  planActionGrid,
  supportsActionColumns,
  type ActionGridFamily,
} from '@/templates/shared/action-grid';

const SHORT = [
  { label: 'Falar no WhatsApp' },
  { label: 'Ligar agora' },
  { label: 'Ver Instagram' },
  { label: 'Como chegar' },
  { label: 'Visitar site' },
];

function plan(family: ActionGridFamily, overrides: Partial<Parameters<typeof planActionGrid>[0]> = {}) {
  return planActionGrid({
    family,
    columns: null,
    actions: SHORT,
    hasCatalog: true,
    density: 'normal',
    textScale: 1,
    bodyFont: 'Manrope',
    ...overrides,
  });
}

describe('regra única das 2 colunas (sem buracos)', () => {
  it('só os 5 modelos de grade suportam o seletor de colunas', () => {
    expect([...ACTION_GRID_FAMILIES]).toEqual(['apetite', 'pulso', 'cuidado', 'atelie', 'rota-movel']);
    for (const family of ACTION_GRID_FAMILIES) expect(supportsActionColumns(family)).toBe(true);
    for (const family of ['editorial', 'noir', 'confianca', 'assinatura', 'bairro', 'cafe']) {
      expect(supportsActionColumns(family)).toBe(false);
    }
  });

  it('pares na ordem; se a quantidade de rápidas for ímpar, só a última ocupa a linha inteira', () => {
    for (const family of ACTION_GRID_FAMILIES) {
      expect(plan(family, { actions: SHORT.slice(0, 4) })).toEqual({ singleColumn: false, wideQuickIndexes: [] });
      expect(plan(family, { actions: SHORT.slice(0, 5) })).toEqual({ singleColumn: false, wideQuickIndexes: [4] });
      expect(plan(family, { actions: SHORT.slice(0, 3) })).toEqual({ singleColumn: false, wideQuickIndexes: [2] });
      expect(plan(family, { actions: SHORT.slice(0, 2) })).toEqual({ singleColumn: false, wideQuickIndexes: [] });
      // Com ou sem catálogo, a regra das rápidas é a mesma (o catálogo é sempre linha inteira no JSX).
      expect(plan(family, { actions: SHORT.slice(0, 3), hasCatalog: false })).toEqual({ singleColumn: false, wideQuickIndexes: [2] });
      // 1 rápida + catálogo: a rápida ocupa a linha inteira (sem meia-célula vazia).
      expect(plan(family, { actions: SHORT.slice(0, 1) })).toEqual({ singleColumn: false, wideQuickIndexes: [0] });
    }
  });

  it('1 coluna escolhida pelo usuário, packed ou cartão com 1 botão empilha sem largura de grade', () => {
    for (const family of ACTION_GRID_FAMILIES) {
      expect(plan(family, { columns: 1 })).toEqual({ singleColumn: true, wideQuickIndexes: [] });
      expect(plan(family, { density: 'packed' })).toEqual({ singleColumn: true, wideQuickIndexes: [] });
      expect(plan(family, { actions: SHORT.slice(0, 1), hasCatalog: false })).toEqual({ singleColumn: true, wideQuickIndexes: [] });
    }
  });

  it('rótulo longo (24 caracteres) que não cabe em meia-célula cai para 1 coluna em vez de quebrar', () => {
    for (const family of ACTION_GRID_FAMILIES) {
      const actions = [{ label: 'Tabela de preços da casa' }, ...SHORT.slice(1)];
      const result = plan(family, { actions, bodyFont: 'Sora', textScale: 1 });
      expect(result.singleColumn, family).toBe(true);
      expect(result.wideQuickIndexes).toEqual([]);
    }
  });

  it('rótulo longo só na ação ímpar (que ocupa a linha inteira) não força 1 coluna', () => {
    const actions = [
      { label: 'Falar no WhatsApp' },
      { label: 'Ligar agora' },
      { label: 'Tabela de preços da casa' },
    ];
    const result = plan('pulso', { actions, textScale: 1.188 });
    expect(result).toEqual({ singleColumn: false, wideQuickIndexes: [2] });
  });

  it('"Falar no WhatsApp" cabe em 1 linha na meia-célula com o chrome enxuto no preset Máximo compacto (Manrope)', () => {
    expect(halfCellLabelWidth('pulso')).toBeGreaterThanOrEqual(410);
    for (const family of ['pulso', 'cuidado'] as const) {
      const result = plan(family, {
        actions: SHORT.slice(0, 5),
        density: 'compact',
        textScale: 1.188,
        bodyFont: 'Manrope',
      });
      expect(result, family).toEqual({ singleColumn: false, wideQuickIndexes: [4] });
    }
    // Sora é mais larga: o mesmo rótulo cai para 1 coluna em vez de quebrar.
    expect(plan('pulso', { actions: SHORT.slice(0, 5), density: 'compact', textScale: 1.188, bodyFont: 'Sora' }).singleColumn).toBe(true);
  });
});
