import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

interface LayoutReport {
  pages: number;
  issues: string[];
  items: number;
  fontsStatus: string;
}

async function inspectLayout(page: Page): Promise<LayoutReport> {
  return page.evaluate(() => {
    const issues: string[] = [];
    const pages = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page'));
    if (pages.length === 0) issues.push('nenhuma página renderizada');

    pages.forEach((pageEl, index) => {
      const pageRect = pageEl.getBoundingClientRect();
      if (pageEl.scrollHeight > pageEl.clientHeight + 2) {
        issues.push(`página ${index + 1}: conteúdo maior que a página (${pageEl.scrollHeight}px)`);
      }
      const content = pageEl.querySelector<HTMLElement>('.tp-catalog__content');
      if (content && content.scrollHeight > content.clientHeight + 2) {
        issues.push(`página ${index + 1}: catálogo estourou a área útil (${content.scrollHeight} > ${content.clientHeight})`);
      }

      for (const el of Array.from(pageEl.querySelectorAll<HTMLElement>('*'))) {
        // Elementos decorativos (aria-hidden) podem sangrar de propósito; são cortados pela página.
        if (el.closest('[aria-hidden="true"]')) continue;
        // Textos com line-clamp escondem o excesso de propósito.
        if (el.closest('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3')) continue;

        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;

        const rect = el.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) continue;

        const epsilon = 1.5;
        const outside =
          rect.bottom > pageRect.bottom + epsilon ||
          rect.top < pageRect.top - epsilon ||
          rect.right > pageRect.right + epsilon ||
          rect.left < pageRect.left - epsilon;

        if (outside) {
          const classes = String(el.className).split(' ').slice(0, 2).join('.');
          issues.push(
            `página ${index + 1} (${pageEl.id || pageEl.getAttribute('data-page-kind')}): <${el.tagName.toLowerCase()} class="${classes}"> fora da página ` +
              `[topo ${Math.round(rect.top - pageRect.top)}, base ${Math.round(rect.bottom - pageRect.top)}, esq ${Math.round(rect.left - pageRect.left)}, dir ${Math.round(rect.right - pageRect.left)}]`,
          );
        }
        if (issues.length > 12) break;
      }
    });

    return {
      pages: pages.length,
      issues: issues.slice(0, 12),
      items: document.querySelectorAll('.tp-item').length,
      fontsStatus: document.fonts.status,
    };
  });
}

test.describe('Matriz de layout dos 48 modelos', () => {
  test('amostras padrão e de estresse não estouram em nenhum modelo', async ({ page }) => {
    test.setTimeout(420_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;

        // 1) Amostra padrão do universo da família
        await page.goto(`/render-sample/${family.key}/${finish.key}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const normal = await inspectLayout(page);
        if (normal.issues.length > 0 || normal.pages < 2) {
          failures.push(`[${id}] padrão (${normal.pages} pág.): ${normal.issues.join(' | ') || 'menos de 2 páginas'}`);
        }

        // 2) Conteúdo de estresse: nome no limite, 5 botões + catálogo, 6 categorias, 40 itens
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const stress = await inspectLayout(page);
        if (stress.issues.length > 0) {
          failures.push(`[${id}] estresse (${stress.pages} pág., ${stress.items} itens): ${stress.issues.join(' | ')}`);
        }
        if (stress.pages > 10) failures.push(`[${id}] estresse gerou ${stress.pages} páginas (máx. 10)`);
        if (stress.items !== 40) failures.push(`[${id}] estresse renderizou ${stress.items} itens em vez de 40`);
        if (stress.fontsStatus !== 'loaded') failures.push(`[${id}] fontes não terminaram de carregar (${stress.fontsStatus})`);
      }
    }

    expect(failures, `${failures.length} falha(s) de layout:\n${failures.join('\n')}`).toEqual([]);
  });
});
