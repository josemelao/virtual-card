import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

const NEW_FAMILIES = CATALOG_FAMILIES.filter((family) => family.universe === 'digital' || family.universe === 'independent');

interface DenseReport {
  error?: string;
  issues: string[];
  clipped: string[];
  actions: number;
  heroGap?: number;
  gap?: number;
  footerBottom?: number;
  density?: string | null;
  photos?: number;
  logos?: number;
  heroCapped?: number;
}

async function inspectDenseCover(page: Page) {
  return page.evaluate(() => {
    const issues: string[] = [];
    const clipped: string[] = [];
    const pages = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page'));
    const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
    if (!cover) return { error: 'capa ausente', issues, clipped, actions: 0 };
    const coverRect = cover.getBoundingClientRect();
    for (const pageEl of pages) {
      if (pageEl.scrollHeight > pageEl.clientHeight + 2) issues.push(`conteúdo maior que a página (${pageEl.scrollHeight}px)`);
    }
    for (const el of Array.from(cover.querySelectorAll<HTMLElement>('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3, .tp-desc'))) {
      if (el.closest('[aria-hidden="true"]')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const text = (el.textContent || '').trim();
      if (!text) continue;
      const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
      if (el.scrollHeight - el.clientHeight > Math.max(4, line * 0.35)) {
        clipped.push(`clamp cortou "${text.slice(0, 32)}"`);
      }
    }
    for (const el of Array.from(cover.querySelectorAll<HTMLElement>('*'))) {
      if (el.closest('[aria-hidden="true"]')) continue;
      if (el.closest('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      if (
        rect.bottom > coverRect.bottom + 1.5 ||
        rect.top < coverRect.top - 1.5 ||
        rect.right > coverRect.right + 1.5 ||
        rect.left < coverRect.left - 1.5
      ) {
        const classes = String(el.className).split(' ').slice(0, 2).join('.');
        issues.push(`<${el.tagName.toLowerCase()} class="${classes}"> fora da capa`);
      }
    }
    const identity = cover.querySelector<HTMLElement>('[data-cover-identity]');
    const bottom = cover.querySelector<HTMLElement>('[data-cover-bottom]');
    const hero = cover.querySelector<HTMLElement>('[data-cover-hero]');
    const footer = cover.querySelector<HTMLElement>('footer, [class*="__foot"]');
    if (!identity || !bottom || !hero || !footer) return { error: 'blocos da capa ausentes', issues, clipped, actions: 0 };
    const heroRect = hero.getBoundingClientRect();
    const identityRect = identity.getBoundingClientRect();
    const bottomRect = bottom.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    const heroMaxHeight = parseFloat(getComputedStyle(hero).maxHeight);
    return {
      issues: issues.slice(0, 8),
      clipped: clipped.slice(0, 8),
      actions: bottom.querySelectorAll('[class*="__actions"] > a').length,
      heroGap: Math.round(identityRect.top - heroRect.bottom),
      gap: Math.round(bottomRect.top - identityRect.bottom),
      footerBottom: Math.round(footerRect.bottom - coverRect.top),
      density: cover.getAttribute('data-density'),
      photos: cover.querySelectorAll('img[data-cover-photo]').length,
      logos: cover.querySelectorAll('img[data-logo]').length,
      heroCapped: Number.isFinite(heroMaxHeight) && heroRect.height >= heroMaxHeight - 2 ? 1 : 0,
    };
  });
}

test.describe('Novos modelos — cenário pesado (imagens + máximo de botões + preset Máximo)', () => {
  test('24 modelos em estresse@Máximo: 6 ações, foto, logo, densidade e sem estouro/corte', async ({ page }) => {
    test.setTimeout(1_200_000);
    const failures: string[] = [];
    for (const family of NEW_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress&scale=maximo`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = (await inspectDenseCover(page)) as DenseReport;
        if ('error' in report && report.error) {
          failures.push(`[${id}] ${report.error}`);
          continue;
        }
        const problems = [...report.issues, ...report.clipped];
        if (problems.length) failures.push(`[${id}] ${problems.join(' | ')}`);
        if (report.actions !== 6) failures.push(`[${id}] ${report.actions} ações visíveis (esperado 6)`);
        if (report.photos !== 1) failures.push(`[${id}] foto de capa ausente`);
        if ((report.logos ?? 0) < 1) failures.push(`[${id}] logo ausente`);
        if (report.density !== 'packed') failures.push(`[${id}] data-density=${report.density} (esperado packed)`);
        if ((report.footerBottom ?? 0) > 1900) failures.push(`[${id}] rodapé invadindo a margem (${report.footerBottom})`);
      }
    }
    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });

  test('24 modelos em short@Máximo: 5 ações + imagem + logo, sem vão >64px (ou 480px com herói no teto) nem sobreposição', async ({ page }) => {
    test.setTimeout(1_200_000);
    const failures: string[] = [];
    for (const family of NEW_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=short&scale=maximo`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = (await inspectDenseCover(page)) as DenseReport;
        if ('error' in report && report.error) {
          failures.push(`[${id}] ${report.error}`);
          continue;
        }
        const problems = [...report.issues, ...report.clipped];
        if (problems.length) failures.push(`[${id}] ${problems.join(' | ')}`);
        if (report.actions !== 5) failures.push(`[${id}] ${report.actions} ações visíveis (esperado 5)`);
        if (report.photos !== 1) failures.push(`[${id}] foto de capa ausente`);
        if ((report.logos ?? 0) < 1) failures.push(`[${id}] logo ausente`);
        // Cuidado tem teto de herói (640px): com conteúdo curto a sobra vira respiro abaixo da
        // identidade (intencional, aprovado nos mockups); os demais continuam com no máximo 64px.
        const maxGap = report.heroCapped ? 480 : 64;
        if ((report.heroGap ?? 0) > 64 || (report.gap ?? 0) > maxGap) {
          failures.push(`[${id}] vão herói/identidade/ações: ${report.heroGap}/${report.gap} (máx. 64/${maxGap})`);
        }
        if ((report.heroGap ?? 0) < -2 || (report.gap ?? 0) < -2) failures.push(`[${id}] blocos sobrepostos: ${report.heroGap}/${report.gap}`);
        if ((report.footerBottom ?? 0) > 1900) failures.push(`[${id}] rodapé invadindo a margem (${report.footerBottom})`);
      }
    }
    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });
});
