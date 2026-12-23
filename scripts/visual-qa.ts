// Gera lâminas de QA visual (normal e conteúdo máximo) para as 18 famílias.
// Requer o servidor de desenvolvimento rodando (npm run dev).
// Uso: npm run qa:visual
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const outDir = join(root, 'docs', 'qa');
mkdirSync(outDir, { recursive: true });

const baseUrl = process.env.GALLERY_BASE_URL ?? 'http://localhost:3000';
const channel = (process.env.PDF_BROWSER_CHANNEL ?? 'msedge') as 'msedge' | 'chrome';
const browser = await chromium.launch({ channel, headless: true });
const TILE_W = 300;
const TILE_H = 533;

try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const family of CATALOG_FAMILIES) {
    for (const mode of ['normal', 'max'] as const) {
      const tiles: { input: Buffer; left: number; top: number }[] = [];
      for (const [index, finish] of family.finishes.entries()) {
        const query = mode === 'max' ? '?fixture=stress&scale=maximo' : '';
        await page.goto(`${baseUrl}/render-sample/${family.key}/${finish.key}${query}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30000 });
        const png = await page.locator('.pdf-page').first().screenshot({ type: 'png' });
        const tile = await sharp(png).resize(TILE_W, TILE_H, { fit: 'cover' }).png().toBuffer();
        tiles.push({ input: tile, left: index * TILE_W, top: 0 });
      }
      const file = join(outDir, `${family.key}--${mode}.webp`);
      await sharp({ create: { width: TILE_W * family.finishes.length, height: TILE_H, channels: 3, background: '#000000' } })
        .composite(tiles)
        .webp({ quality: 80, effort: 4 })
        .toFile(file);
      console.log(`✓ ${family.key} (${mode})`);
    }
  }
} finally {
  await browser.close();
}
console.log(`Lâminas de QA em ${outDir}`);
