import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';
import { LIMITS, TEXT_SCALES } from '../src/features/cards/schema';

interface LayoutReport {
  pages: number;
  issues: string[];
  clipped: string[];
  items: number;
  fontsStatus: string;
}

async function inspectLayout(page: Page): Promise<LayoutReport> {
  return page.evaluate(() => {
    const issues: string[] = [];
    const clipped: string[] = [];
    const pages = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page'));
    if (pages.length === 0) issues.push('nenhuma página renderizada');

    pages.forEach((pageEl, index) => {
      const pageRect = pageEl.getBoundingClientRect();
      const kind = pageEl.getAttribute('data-page-kind') || pageEl.id;
      if (pageEl.scrollHeight > pageEl.clientHeight + 2) {
        issues.push(`página ${index + 1}: conteúdo maior que a página (${pageEl.scrollHeight}px)`);
      }
      const coverFooter = pageEl.querySelector<HTMLElement>('footer, [class*="__foot"]');
      if (kind === 'cover' && coverFooter) {
        const footerRect = coverFooter.getBoundingClientRect();
        if (footerRect.bottom > pageRect.bottom - 20) {
          issues.push(`página ${index + 1}: rodapé invadindo a margem inferior (base ${Math.round(footerRect.bottom - pageRect.top)} de 1920)`);
        }
      }
      const content = pageEl.querySelector<HTMLElement>('.tp-catalog__content');
      if (content && content.scrollHeight > content.clientHeight + 2) {
        issues.push(`página ${index + 1}: catálogo estourou a área útil (${content.scrollHeight} > ${content.clientHeight})`);
      }

      // Textos com limite de linhas precisam caber inteiros (conteúdo máximo do esquema).
      for (const el of Array.from(pageEl.querySelectorAll<HTMLElement>('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3, .tp-clamp-4, .tp-clamp-5, .tp-clamp-6, .tp-clamp-7, .tp-desc'))) {
        if (el.closest('[aria-hidden="true"]')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const text = (el.textContent || '').trim();
        if (!text) continue;
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
        const heightClip = el.scrollHeight - el.clientHeight > Math.max(4, line * 0.35);
        const widthClip = el.scrollWidth - el.clientWidth > 4 && /nowrap|clamp-1/.test(String(el.className));
        if (heightClip || widthClip) {
          const classes = String(el.className).split(' ').filter((c) => c.startsWith('f-') || c.startsWith('tp-')).slice(0, 2).join('.');
          clipped.push(`página ${index + 1} (${kind}): ${classes}="${text.slice(0, 40)}${text.length > 40 ? '…' : ''}"`);
        }
      }

      for (const el of Array.from(pageEl.querySelectorAll<HTMLElement>('*'))) {
        // Elementos decorativos (aria-hidden) podem sangrar de propósito; são cortados pela página.
        if (el.closest('[aria-hidden="true"]')) continue;
        // Textos com line-clamp escondem o excesso de propósito (mas são conferidos acima).
        if (el.closest('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3, .tp-clamp-4, .tp-clamp-5, .tp-clamp-6, .tp-clamp-7')) continue;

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
            `página ${index + 1} (${kind}): <${el.tagName.toLowerCase()} class="${classes}"> fora da página ` +
              `[topo ${Math.round(rect.top - pageRect.top)}, base ${Math.round(rect.bottom - pageRect.top)}, esq ${Math.round(rect.left - pageRect.left)}, dir ${Math.round(rect.right - pageRect.left)}]`,
          );
        }
        if (issues.length > 12) break;
      }
    });

    return {
      pages: pages.length,
      issues: issues.slice(0, 12),
      clipped: clipped.slice(0, 12),
      items: document.querySelectorAll('.tp-item').length,
      fontsStatus: document.fonts.status,
    };
  });
}

/** Mede o vão entre identidade e bloco de ações/rodapé na capa e a posição do rodapé. */
async function inspectCoverGap(page: Page) {
  return page.evaluate(() => {
    const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
    if (!cover) return { error: 'capa não encontrada' };
    const identity = cover.querySelector<HTMLElement>('[data-cover-identity]');
    const bottom = cover.querySelector<HTMLElement>('[data-cover-bottom]');
    const hero = cover.querySelector<HTMLElement>('[data-cover-hero]');
    if (!identity || !bottom || !hero) return { error: 'herói, identidade ou bloco inferior ausente' };
    const coverRect = cover.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    const identityRect = identity.getBoundingClientRect();
    const bottomRect = bottom.getBoundingClientRect();
    const footer = cover.querySelector<HTMLElement>('footer, [class*="__foot"]');
    const footerRect = footer?.getBoundingClientRect();
    return {
      heroGap: Math.round(identityRect.top - heroRect.bottom),
      gap: Math.round(bottomRect.top - identityRect.bottom),
      footerBottom: footerRect ? Math.round(footerRect.bottom - coverRect.top) : null,
    };
  });
}

test.describe('Matriz de layout dos 48 modelos', () => {
  test('conteúdo curto no preset Máximo preenche a capa sem vão entre identidade e ações', async ({ page }) => {
    test.setTimeout(1_200_000);
    const failures: string[] = [];
    const MAX_GAP = 64;

    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=short&scale=maximo`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const layout = await inspectLayout(page);
        const problems = [...layout.issues, ...layout.clipped];
        if (problems.length > 0) failures.push(`[${id}] curto@maximo (${layout.pages} pág.): ${problems.join(' | ')}`);
        if (layout.fontsStatus !== 'loaded') failures.push(`[${id}] curto@maximo: fontes não terminaram de carregar (${layout.fontsStatus})`);
        const gap = await inspectCoverGap(page);
        if ('error' in gap) failures.push(`[${id}] curto@maximo: ${gap.error}`);
        else {
          if (gap.gap > MAX_GAP) failures.push(`[${id}] curto@maximo: vão de ${gap.gap}px entre identidade e ações (máx. ${MAX_GAP}px)`);
          if (gap.gap < -2) failures.push(`[${id}] curto@maximo: identidade e ações sobrepostas (${gap.gap}px)`);
          if (gap.heroGap > MAX_GAP) failures.push(`[${id}] curto@maximo: vão de ${gap.heroGap}px entre herói e identidade (máx. ${MAX_GAP}px)`);
          if (gap.heroGap < -2) failures.push(`[${id}] curto@maximo: herói e identidade sobrepostos (${gap.heroGap}px)`);
          if (gap.footerBottom !== null && gap.footerBottom > 1920 - 20) {
            failures.push(`[${id}] curto@maximo: rodapé invadindo a margem inferior (base ${gap.footerBottom} de 1920)`);
          }
        }
      }
    }

    expect(failures, `${failures.length} falha(s) de layout no conteúdo curto:\n${failures.join('\n')}`).toEqual([]);
  });

  test('amostras padrão e de estresse (Amplo, Maior e Máximo) não estouram nem cortam texto em nenhum modelo', async ({ page }) => {
    test.setTimeout(1_200_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;

        // 1) Amostra padrão do universo da família
        await page.goto(`/render-sample/${family.key}/${finish.key}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const normal = await inspectLayout(page);
        if (normal.issues.length > 0 || normal.clipped.length > 0 || normal.pages < 2) {
          failures.push(
            `[${id}] padrão (${normal.pages} pág.): ${[...normal.issues, ...normal.clipped].join(' | ') || 'menos de 2 páginas'}`,
          );
        }

        // 2) Conteúdo de estresse com todos os campos no limite, nos três presets de legibilidade.
        for (const scale of TEXT_SCALES) {
          await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress&scale=${scale}`, { waitUntil: 'load' });
          await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
          const stress = await inspectLayout(page);
          const problems = [...stress.issues, ...stress.clipped];
          if (problems.length > 0) {
            failures.push(`[${id}] estresse@${scale} (${stress.pages} pág., ${stress.items} itens): ${problems.join(' | ')}`);
          }
          if (stress.pages > LIMITS.maxPdfPages) failures.push(`[${id}] estresse@${scale} gerou ${stress.pages} páginas (máx. ${LIMITS.maxPdfPages})`);
          if (stress.items !== 40) failures.push(`[${id}] estresse@${scale} renderizou ${stress.items} itens em vez de 40`);
          if (stress.fontsStatus !== 'loaded') failures.push(`[${id}] fontes não terminaram de carregar (${stress.fontsStatus})`);
        }
      }
    }

    expect(failures, `${failures.length} falha(s) de layout:\n${failures.join('\n')}`).toEqual([]);
  });
});
