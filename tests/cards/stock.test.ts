import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getStockPhoto, stockPhotosFor, STOCK_PHOTOS } from '@/features/cards/stock';

describe('banco de imagens gratuitas', () => {
  it('tem ids únicos e todos os arquivos existem em public/samples', () => {
    const ids = STOCK_PHOTOS.map((photo) => photo.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const photo of STOCK_PHOTOS) {
      expect(existsSync(join(process.cwd(), 'public', 'samples', photo.file)), photo.file).toBe(true);
      expect(photo.label.length).toBeGreaterThan(2);
    }
  });

  it('tem opções para capa e para itens do catálogo, sem permitir logo', () => {
    expect(stockPhotosFor('cover').length).toBeGreaterThanOrEqual(3);
    expect(stockPhotosFor('item').length).toBeGreaterThanOrEqual(6);
    for (const photo of STOCK_PHOTOS) {
      expect(photo.usages.length).toBeGreaterThan(0);
      for (const usage of photo.usages) expect(['cover', 'item']).toContain(usage);
    }
    expect(getStockPhoto('capa-beleza')?.file).toBe('beauty-cover.jpg');
    expect(getStockPhoto('nao-existe')).toBeUndefined();
  });
});
