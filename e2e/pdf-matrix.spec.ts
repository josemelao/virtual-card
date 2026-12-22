import { expect, test } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { CATALOG_FAMILIES, TOTAL_MODELS } from '../src/templates/catalog-data';
import { LIMITS } from '../src/features/cards/schema';

/** Normaliza texto extraído do PDF: alguns modelos usam maiúsculas e espaçamento entre letras. */
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

/**
 * Gera um PDF real (via Chromium, com o conteúdo de estresse) para cada um dos modelos do catálogo
 * e confere páginas, formato 9:16, texto, links e tamanho. Roda contra a rota de amostra.
 */
test('os modelos do catálogo geram PDFs válidos com o conteúdo de estresse', async ({ page }) => {
  test.setTimeout(900_000);
  const failures: string[] = [];
  let checked = 0;
  let largestBytes = 0;
  let largestModel = '';

  for (const family of CATALOG_FAMILIES) {
    for (const finish of family.finishes) {
      const id = `${family.key}:${finish.key}`;
      try {
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress`, { waitUntil: 'load', timeout: 60_000 });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const domPages = await page.locator('.pdf-page').count();
        await page.emulateMedia({ media: 'print' });
        const pdfBuffer = await page.pdf({
          preferCSSPageSize: true,
          printBackground: true,
          displayHeaderFooter: false,
          margin: { top: '0', right: '0', bottom: '0', left: '0' },
        });

        if (pdfBuffer.length > 15 * 1024 * 1024) failures.push(`${id}: PDF com ${(pdfBuffer.length / 1024 / 1024).toFixed(1)} MB (acima de 15 MB)`);
        if (pdfBuffer.length > largestBytes) {
          largestBytes = pdfBuffer.length;
          largestModel = id;
        }

        const doc = await getDocument({ data: new Uint8Array(pdfBuffer), useSystemFonts: true, verbosity: 0 }).promise;
        if (doc.numPages !== domPages) failures.push(`${id}: PDF tem ${doc.numPages} páginas, DOM tinha ${domPages}`);
        if (doc.numPages > LIMITS.maxPdfPages) failures.push(`${id}: ${doc.numPages} páginas (máximo ${LIMITS.maxPdfPages})`);

        const cover = await doc.getPage(1);
        const coverViewport = cover.getViewport({ scale: 1 });
        if (Math.abs(coverViewport.width - 810) > 0.6 || Math.abs(coverViewport.height - 1440) > 0.6) {
          failures.push(`${id}: capa com ${coverViewport.width}×${coverViewport.height} pt (esperado 810×1440)`);
        }
        const coverText = (await cover.getTextContent()).items.map((item) => ('str' in item ? item.str : '')).join(' ');
        if (!normalizeText(coverText).includes(normalizeText('Studio de Beleza'))) failures.push(`${id}: nome do negócio ausente no texto da capa`);
        const coverLinks = (await cover.getAnnotations()).filter((a) => a.subtype === 'Link');
        const coverUrls = coverLinks.map((a) => a.url).filter(Boolean) as string[];
        const coverDests = coverLinks.map((a) => a.dest).filter(Boolean) as string[];
        if (!coverUrls.some((url) => url.startsWith('https://wa.me/5511987654321?text='))) failures.push(`${id}: link do WhatsApp ausente na capa`);
        if (!coverUrls.some((url) => url.startsWith('https://www.google.com/maps/search/?api=1&query='))) failures.push(`${id}: link de localização ausente na capa`);
        if (!coverDests.includes('catalog-index')) failures.push(`${id}: capa sem link interno para o sumário`);

        if (doc.numPages >= 4) {
          const catalogPage = await doc.getPage(3);
          const catalogViewport = catalogPage.getViewport({ scale: 1 });
          if (Math.abs(catalogViewport.width - 810) > 0.6 || Math.abs(catalogViewport.height - 1440) > 0.6) {
            failures.push(`${id}: página de catálogo fora do formato 9:16`);
          }
          const catalogText = (await catalogPage.getTextContent()).items.map((item) => ('str' in item ? item.str : '')).join(' ');
          if (!normalizeText(catalogText).includes(normalizeText('Categoria 1'))) failures.push(`${id}: primeira categoria ausente no catálogo`);
          const catalogLinks = (await catalogPage.getAnnotations()).filter((a) => a.subtype === 'Link');
          const itemLinks = catalogLinks.map((a) => a.url).filter(Boolean) as string[];
          if (!itemLinks.some((url) => url.startsWith('https://wa.me/5511987654321?text='))) {
            failures.push(`${id}: botão de pedir/agendar ausente no catálogo`);
          }
        }

        await doc.cleanup?.();
        checked++;
      } catch (error) {
        failures.push(`${id}: erro ao gerar/inspecionar PDF — ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`);
      }
    }
  }

  console.log(`PDFs verificados: ${checked}/${TOTAL_MODELS} · maior arquivo: ${largestModel} (${(largestBytes / 1024 / 1024).toFixed(2)} MB)`);
  expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  expect(checked).toBe(TOTAL_MODELS);
});
