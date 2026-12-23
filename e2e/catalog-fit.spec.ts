import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

interface BreakIssue {
  page: number;
  free: number;
  needed: number;
  excess: number;
}

/**
 * Mede, nas páginas de catálogo renderizadas, se algum item que ficou para a página
 * seguinte caberia na página atual (considerando margem do último item, cabeçalho de
 * nova categoria x continuação e o primeiro item real da página seguinte).
 */
async function findAvoidableBreaks(page: Page): Promise<BreakIssue[]> {
  return page.evaluate(() => {
    const pages = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page[data-page-kind="catalog"]'));
    const infos = pages.map((pageEl) => {
      const content = pageEl.querySelector<HTMLElement>('.tp-catalog__content');
      if (!content) return null;
      const contentRect = content.getBoundingClientRect();
      const sections = Array.from(content.querySelectorAll<HTMLElement>(':scope > .tp-section')).map((section) => {
        const sectionRect = section.getBoundingClientRect();
        const items = Array.from(section.querySelectorAll<HTMLElement>('.tp-item'));
        const first = items[0]?.getBoundingClientRect();
        const last = items[items.length - 1];
        const lastRect = last?.getBoundingClientRect();
        return {
          continuation: section.classList.contains('tp-section--cont'),
          headerHeight: first ? first.top - sectionRect.top : 0,
          firstItemHeight: first?.height ?? 0,
          lastItemBottom: lastRect ? lastRect.bottom : sectionRect.bottom,
          lastItemMarginBottom: last ? parseFloat(getComputedStyle(last).marginBottom) || 0 : 0,
        };
      });
      const bottomUsed = sections.length ? Math.max(...sections.map((s) => s.lastItemBottom)) : contentRect.top;
      return {
        top: contentRect.top,
        bottom: contentRect.bottom,
        free: contentRect.bottom - bottomUsed,
        sections,
      };
    });
    const issues: BreakIssue[] = [];
    for (let i = 0; i < infos.length - 1; i++) {
      const current = infos[i];
      const next = infos[i + 1];
      if (!current || !next || next.sections.length === 0) continue;
      const first = next.sections[0];
      const prevLast = current.sections[current.sections.length - 1];
      const prevMargin = prevLast ? prevLast.lastItemMarginBottom : 0;
      const header = first.continuation ? 0 : first.headerHeight;
      const needed = prevMargin + header + first.firstItemHeight + first.lastItemMarginBottom;
      if (current.free >= needed + 1) {
        issues.push({
          page: i + 1,
          free: Math.round(current.free),
          needed: Math.round(needed),
          excess: Math.round(current.free - needed),
        });
      }
    }
    return issues;
  });
}

const TOLERANCE = 12; // folga de segurança do estimador (px); acima disso o vão é visível/evitável

test.describe('Paginação do catálogo — sem quebra desnecessária', () => {
  test('72 modelos no conteúdo padrão: próximo item não cabe com folga na página anterior', async ({ page }) => {
    test.setTimeout(900_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const issues = (await findAvoidableBreaks(page)).filter((issue) => issue.excess > TOLERANCE);
        for (const issue of issues) {
          failures.push(
            `[${id}] página ${issue.page} de catálogo: sobram ${issue.free}px e o próximo item precisa de ${issue.needed}px (excesso ${issue.excess}px)`,
          );
        }
      }
    }
    expect(failures, `${failures.length} quebra(s) evitável(is):\n${failures.join('\n')}`).toEqual([]);
  });

  test('estresse@Máximo (1 acabamento por família): quebra só quando o próximo bloco não cabe', async ({ page }) => {
    test.setTimeout(600_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      const finish = family.finishes[0];
      const id = `${family.key}:${finish.key}`;
      await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress&scale=maximo`, { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
      const issues = (await findAvoidableBreaks(page)).filter((issue) => issue.excess > TOLERANCE);
      for (const issue of issues) {
        failures.push(
          `[${id}] estresse@Máximo página ${issue.page}: sobram ${issue.free}px e o próximo item precisa de ${issue.needed}px (excesso ${issue.excess}px)`,
        );
      }
    }
    expect(failures, `${failures.length} quebra(s) evitável(is):\n${failures.join('\n')}`).toEqual([]);
  });
});
