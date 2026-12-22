// Gera as 72 miniaturas da galeria a partir das amostras reais dos modelos.
// Requer o servidor de desenvolvimento rodando (npm run dev) e ENABLE_SAMPLE_RENDER=1.
// Uso: npm run gallery:generate
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const outDir = join(root, 'public', 'gallery');
mkdirSync(outDir, { recursive: true });

const baseUrl = process.env.GALLERY_BASE_URL ?? 'http://localhost:3000';
const channel = process.env.PDF_BROWSER_CHANNEL ?? 'msedge';
const browser = await chromium.launch({ channel: channel as 'msedge' | 'chrome', headless: true });
const models: { id: string; family: string; finish: string; thumbnail: string; name: string }[] = [];

try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const family of CATALOG_FAMILIES) {
    for (const finish of family.finishes) {
      const url = `${baseUrl}/render-sample/${family.key}/${finish.key}`;
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30000 });
      const cover = page.locator('.pdf-page').first();
      const png = await cover.screenshot({ type: 'png' });
      const file = `${family.key}--${finish.key}.webp`;
      await sharp(png).resize(540, 960, { fit: 'cover' }).webp({ quality: 80, effort: 4 }).toFile(join(outDir, file));
      models.push({
        id: `${family.key}:${finish.key}`,
        family: family.key,
        finish: finish.key,
        thumbnail: `/gallery/${file}`,
        name: `${family.name} ${finish.name}`,
      });
      console.log(`✓ ${family.key}:${finish.key}`);
    }
  }
} finally {
  await browser.close();
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), models }, null, 2));
console.log(`Galeria gerada com ${models.length} modelos em ${outDir}`);
