import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getStockPhoto, stockPhotosFor, STOCK_PHOTOS, STOCK_THEMES } from '@/features/cards/stock';

describe('banco de imagens gratuitas', () => {
  it('tem ids únicos, temas válidos e todos os arquivos existem em public/samples', () => {
    const ids = STOCK_PHOTOS.map((photo) => photo.id);
    expect(new Set(ids).size).toBe(ids.length);
    const themes = STOCK_THEMES.map((theme) => theme.id);
    for (const photo of STOCK_PHOTOS) {
      expect(existsSync(join(process.cwd(), 'public', 'samples', photo.file)), photo.file).toBe(true);
      expect(photo.label.length).toBeGreaterThan(2);
      expect(themes).toContain(photo.theme);
    }
  });

  it('tem opções para capa e para itens do catálogo, sem permitir logo', () => {
    expect(STOCK_PHOTOS.length).toBeGreaterThanOrEqual(24);
    expect(stockPhotosFor('cover').length).toBeGreaterThanOrEqual(10);
    expect(stockPhotosFor('item').length).toBeGreaterThanOrEqual(18);
    for (const photo of STOCK_PHOTOS) {
      expect(photo.usages.length).toBeGreaterThan(0);
      for (const usage of photo.usages) expect(['cover', 'item']).toContain(usage);
    }
    expect(getStockPhoto('capa-beleza')?.file).toBe('beauty-cover.jpg');
    expect(getStockPhoto('nao-existe')).toBeUndefined();
  });

  it('filtra por tema sem perder os usos', () => {
    const food = stockPhotosFor('item', 'alimentacao');
    expect(food.length).toBeGreaterThanOrEqual(6);
    expect(food.every((photo) => photo.theme === 'alimentacao' && photo.usages.includes('item'))).toBe(true);
    expect(stockPhotosFor('cover', 'todos').length).toBe(stockPhotosFor('cover').length);
  });
});
