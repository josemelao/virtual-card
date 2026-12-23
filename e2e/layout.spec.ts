import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';
import { LIMITS, TEXT_SCALES } from '../src/features/cards/schema';

interface LayoutReport {
  pages: number;
  issues: string[];
  clipped: string[];
  items: number;
  fontsStatus: string;
  coverActions: number;
  coverFonts: { desc: number; info: number; action: number; foot: number };
  coverDensity: string | null;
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
      for (const el of Array.from(pageEl.querySelectorAll<HTMLElement>('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3, .tp-clamp-4, .tp-clamp-5, .tp-clamp-6, .tp-clamp-7, .tp-clamp-8, .tp-clamp-10, .tp-desc'))) {
        if (el.closest('[aria-hidden="true"]')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const text = (el.textContent || '').trim();
        if (!text) continue;
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
        const heightClip = el.scrollHeight - el.clientHeight > Math.max(4, line * 0.35);
        const widthClip = el.scrollWidth - el.clientWidth > 4 && /nowrap|clamp-1/.test(String(el.className));
        // Clones não herdam as variáveis/fontes da página se forem para o body; anexar ao pai mantém o contexto.
        let clampedClip = false;
        if (el.classList.contains('tp-desc')) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 10) {
            const clone = el.cloneNode(true) as HTMLElement;
            clone.removeAttribute('class');
            clone.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;display:block;overflow:visible;-webkit-line-clamp:unset;line-clamp:unset;max-height:none;max-width:none;width:${rect.width}px;font-family:${style.fontFamily};font-size:${style.fontSize};font-weight:${style.fontWeight};line-height:${style.lineHeight};letter-spacing:${style.letterSpacing};text-transform:${style.textTransform};margin:0;`;
            el.parentElement?.appendChild(clone);
            const fullHeight = clone.getBoundingClientRect().height;
            clone.remove();
            clampedClip = fullHeight - el.clientHeight > 4;
          }
        }
        if (heightClip || widthClip || clampedClip) {
          const classes = String(el.className).split(' ').filter((c) => c.startsWith('f-') || c.startsWith('tp-')).slice(0, 2).join('.');
          clipped.push(`página ${index + 1} (${kind}): ${classes}="${text.slice(0, 40)}${text.length > 40 ? '…' : ''}"`);
        }
      }

      for (const el of Array.from(pageEl.querySelectorAll<HTMLElement>('*'))) {
        // Elementos decorativos (aria-hidden) podem sangrar de propósito; são cortados pela página.
        if (el.closest('[aria-hidden="true"]')) continue;
        // Textos com line-clamp escondem o excesso de propósito (mas são conferidos acima).
        if (el.closest('.tp-clamp-1, .tp-clamp-2, .tp-clamp-3, .tp-clamp-4, .tp-clamp-5, .tp-clamp-6, .tp-clamp-7, .tp-clamp-8, .tp-clamp-10')) continue;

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

    const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
    const actionLinks = cover
      ? Array.from(cover.querySelectorAll<HTMLAnchorElement>('[data-cover-bottom] a')).filter(
          (link) =>
            !link.closest('.f-info') &&
            !link.closest('footer') &&
            !link.closest('[class*="__foot"]') &&
            !String(link.className).includes('infoLink'),
        )
      : [];
    const fontOf = (selector: string) => {
      const el = cover?.querySelector<HTMLElement>(selector);
      return el ? Math.round(parseFloat(getComputedStyle(el).fontSize)) : 0;
    };
    const infoEl = cover?.querySelector<HTMLElement>('.f-info') ?? cover?.querySelector<HTMLElement>('[class*="infoLine"]');
    return {
      pages: pages.length,
      issues: issues.slice(0, 12),
      clipped: clipped.slice(0, 12),
      items: document.querySelectorAll('.tp-item').length,
      fontsStatus: document.fonts.status,
      coverActions: actionLinks.length,
      coverFonts: {
        desc: fontOf('.tp-desc'),
        info: infoEl ? Math.round(parseFloat(getComputedStyle(infoEl).fontSize)) : 0,
        action: fontOf('[data-cover-bottom] [class*="actionlabel"], [data-cover-bottom] [class*="actionLabel"]'),
        foot: fontOf('[data-cover-bottom] footer, [data-cover-bottom] [class*="__foot"]'),
      },
      coverDensity: cover?.getAttribute('data-density') ?? null,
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
    const heroMaxHeight = parseFloat(getComputedStyle(hero).maxHeight);
    const heroCapped = Number.isFinite(heroMaxHeight) && heroRect.height >= heroMaxHeight - 2;
    return {
      heroGap: Math.round(identityRect.top - heroRect.bottom),
      gap: Math.round(bottomRect.top - identityRect.bottom),
      footerBottom: footerRect ? Math.round(footerRect.bottom - coverRect.top) : null,
      heroCapped,
      heroHeight: Math.round(heroRect.height),
      heroMaxHeight: Number.isFinite(heroMaxHeight) ? Math.round(heroMaxHeight) : null,
    };
  });
}

test.describe('Matriz de layout dos modelos do catálogo', () => {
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
        // Catálogo com altura real do conteúdo: os 5 itens curtos cabem em uma página e nenhum cartão passa de 220px.
        const catalogCheck = await page.evaluate(() => {
          const items = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page[data-page-kind="catalog"] .tp-item'));
          const sides = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page[data-page-kind="catalog"] .tp-item__side'));
          const gaps = sides.map((el) => parseFloat(getComputedStyle(el).rowGap || getComputedStyle(el).gap || '0')).filter((n) => Number.isFinite(n));
          return {
            count: items.length,
            maxHeight: Math.round(Math.max(0, ...items.map((el) => el.getBoundingClientRect().height))),
            sides: sides.length,
            minSideGap: gaps.length ? Math.min(...gaps) : 0,
          };
        });
        if (catalogCheck.count !== 5) failures.push(`[${id}] curto@maximo: catálogo renderizou ${catalogCheck.count} itens em vez de 5`);
        if (catalogCheck.maxHeight > 220) {
          failures.push(`[${id}] curto@maximo: cartão do catálogo com ${catalogCheck.maxHeight}px de altura (máx. 220px para conteúdo curto)`);
        }
        if (catalogCheck.sides === 0) failures.push(`[${id}] curto@maximo: nenhuma coluna de preço/botão no catálogo`);
        if (catalogCheck.minSideGap < 12) {
          failures.push(`[${id}] curto@maximo: espaço entre preço e botão de ${catalogCheck.minSideGap}px (mín. 12px)`);
        }
        const gap = await inspectCoverGap(page);
        if ('error' in gap) failures.push(`[${id}] curto@maximo: ${gap.error}`);
        else {
          // Modelos com teto de imagem (Apetite/Confiança/Cuidado) podem ter respiro intencional
          // abaixo da identidade quando o herói já bateu no teto; os demais precisam preencher.
          const maxGap = gap.heroCapped ? 480 : MAX_GAP;
          if (gap.gap > maxGap) {
            failures.push(
              `[${id}] curto@maximo: vão de ${gap.gap}px entre identidade e ações (máx. ${maxGap}px${gap.heroCapped ? '; herói no teto' : ''})`,
            );
          }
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
          // Sempre com conteúdo máximo: todos os botões válidos visíveis e tipografia no piso.
          if (stress.coverActions !== 6) failures.push(`[${id}] estresse@${scale}: ${stress.coverActions} botões na capa (esperado 6)`);
          if (stress.coverFonts.desc < 33) failures.push(`[${id}] estresse@${scale}: descrição ${stress.coverFonts.desc}px (piso 33px; 0,94 em acabamentos com ajuste de corpo)`);
          if (stress.coverFonts.info < 30) failures.push(`[${id}] estresse@${scale}: informações ${stress.coverFonts.info}px (piso 30px; 0,94 em acabamentos com ajuste de corpo)`);
          if (stress.coverFonts.action < 30) failures.push(`[${id}] estresse@${scale}: rótulo de botão ${stress.coverFonts.action}px (piso 30px)`);
          if (stress.coverFonts.foot < 24) failures.push(`[${id}] estresse@${scale}: rodapé ${stress.coverFonts.foot}px (piso 24px)`);
          if (stress.coverDensity !== 'packed') failures.push(`[${id}] estresse@${scale}: densidade ${stress.coverDensity} (esperado packed)`);
        }
      }
    }

    expect(failures, `${failures.length} falha(s) de layout:\n${failures.join('\n')}`).toEqual([]);
  });

  test('foto de capa com zoom fica contida no quadro dedicado em todos os modelos', async ({ page }) => {
    test.setTimeout(600_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?crop=1`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = await page.evaluate(() => {
          const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
          const img = cover?.querySelector<HTMLElement>('[data-cover-photo]');
          if (!cover || !img) return { error: 'foto de capa ausente' };
          if (!/scale\(1\.8\)/.test(img.getAttribute('style') ?? '')) return { error: 'zoom não aplicado à foto' };
          let el: HTMLElement | null = img.parentElement;
          let clip: string | null = null;
          while (el && el !== cover) {
            const style = getComputedStyle(el);
            if (/(hidden|clip|auto|scroll)/.test(`${style.overflowX} ${style.overflowY}`)) {
              clip = String(el.className).split(' ').slice(0, 2).join('.');
              break;
            }
            el = el.parentElement;
          }
          const hero = cover.querySelector<HTMLElement>('[data-cover-hero]');
          const corners = cover.querySelectorAll<HTMLElement>('[class*="__corner"]');
          return { clip, corners: corners.length, heroOverflow: hero ? getComputedStyle(hero).overflow : null };
        });
        if ('error' in report) failures.push(`${id}: ${report.error}`);
        else {
          if (!report.clip) failures.push(`${id}: zoom da foto escapa sem quadro com overflow hidden antes da página`);
          // No Técnico os cantos decorativos ficam 8px para fora do herói: o clipping deve ser só da foto (quadro interno).
          if (family.key === 'tecnico') {
            if (report.corners !== 4) failures.push(`${id}: cantos decorativos ausentes (${report.corners}/4)`);
            if (report.heroOverflow !== 'visible') failures.push(`${id}: herói do Técnico com overflow ${report.heroOverflow} corta os cantos decorativos`);
          }
        }
      }
    }
    expect(failures, `${failures.length} falha(s) de contenção da foto:\n${failures.join('\n')}`).toEqual([]);
  });

  test('logo preenche os quadros quadrados dos modelos (cover, sem padding interno)', async ({ page }) => {
    test.setTimeout(600_000);
    const failures: string[] = [];
    let checkedFrames = 0;
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?logo=1`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = await page.evaluate(() => {
          const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
          if (!cover) return { error: 'capa ausente' };
          const logos = Array.from(cover.querySelectorAll<HTMLImageElement>('img[data-logo]'));
          if (logos.length === 0) return { error: 'nenhuma logo com data-logo na capa' };
          const frames = Array.from(cover.querySelectorAll<HTMLElement>('[data-logo-frame]')).map((frame) => {
            const img = frame.querySelector<HTMLImageElement>('img[data-logo]');
            if (!img) return { error: 'quadro sem img[data-logo]' };
            const style = getComputedStyle(img);
            const parentStyle = getComputedStyle(frame);
            return {
              width: img.clientWidth,
              height: img.clientHeight,
              frameWidth: frame.clientWidth,
              frameHeight: frame.clientHeight,
              fit: style.objectFit,
              padding: Math.max(
                parseFloat(parentStyle.paddingTop),
                parseFloat(parentStyle.paddingRight),
                parseFloat(parentStyle.paddingBottom),
                parseFloat(parentStyle.paddingLeft),
              ),
              overflow: parentStyle.overflow,
            };
          });
          return { frames };
        });
        if ('error' in report) {
          failures.push(`${id}: ${report.error}`);
          continue;
        }
        for (const frame of report.frames) {
          if ('error' in frame) {
            failures.push(`${id}: ${frame.error}`);
            continue;
          }
          checkedFrames += 1;
          if (frame.fit !== 'cover') failures.push(`${id}: quadro do logo com object-fit ${frame.fit}`);
          if (frame.padding !== 0) failures.push(`${id}: quadro do logo com padding interno de ${frame.padding}px`);
          if (frame.overflow !== 'hidden') failures.push(`${id}: quadro do logo sem overflow hidden`);
          if (frame.width !== frame.frameWidth || frame.height !== frame.frameHeight) {
            failures.push(`${id}: logo ${frame.width}x${frame.height} não preenche o quadro ${frame.frameWidth}x${frame.frameHeight}`);
          }
        }
      }
    }
    if (checkedFrames === 0) failures.push('nenhum quadro de logo quadrado foi encontrado nos modelos');
    expect(failures, `${failures.length} falha(s) de logo:\n${failures.join('\n')}`).toEqual([]);
  });

  test('catálogo com texto largo em caixa alta não é subestimado nem cortado', async ({ page }) => {
    test.setTimeout(1_200_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=caps&scale=maximo`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const layout = await inspectLayout(page);
        const problems = [...layout.issues, ...layout.clipped];
        if (problems.length > 0) failures.push(`[${id}] caps@maximo (${layout.pages} pág.): ${problems.join(' | ')}`);
        if (layout.pages > LIMITS.maxPdfPages) failures.push(`[${id}] caps@maximo gerou ${layout.pages} páginas (máx. ${LIMITS.maxPdfPages})`);
        if (layout.items !== 24) failures.push(`[${id}] caps@maximo renderizou ${layout.items} itens em vez de 24`);
        if (layout.fontsStatus !== 'loaded') failures.push(`[${id}] caps@maximo: fontes não terminaram de carregar (${layout.fontsStatus})`);
      }
    }
    expect(failures, `${failures.length} falha(s) no catálogo em caixa alta:\n${failures.join('\n')}`).toEqual([]);
  });

  test('cartão mínimo respeita o teto do herói e mantém o rodapé na base em todos os modelos', async ({ page }) => {
    test.setTimeout(600_000);
    const failures: string[] = [];
    const MAX_HERO = 1160;
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=minimal&scale=maximo`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const layout = await inspectLayout(page);
        const problems = [...layout.issues, ...layout.clipped];
        if (problems.length > 0) failures.push(`[${id}] mínimo: ${problems.join(' | ')}`);
        const heroHeight = await page.evaluate(() => {
          const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
          const hero = cover?.querySelector<HTMLElement>('[data-cover-hero]');
          return hero ? Math.round(hero.getBoundingClientRect().height) : 0;
        });
        if (heroHeight < 200) failures.push(`[${id}] mínimo: herói ausente ou minúsculo (${heroHeight}px)`);
        if (heroHeight > MAX_HERO) failures.push(`[${id}] mínimo: herói com ${heroHeight}px de altura (máx. ${MAX_HERO}px)`);
        const gap = await inspectCoverGap(page);
        if ('error' in gap) failures.push(`[${id}] mínimo: ${gap.error}`);
        else if (gap.footerBottom !== null && (gap.footerBottom < 1830 || gap.footerBottom > 1900)) {
          failures.push(`[${id}] mínimo: rodapé fora da base (base ${gap.footerBottom} de 1920)`);
        }
      }
    }
    expect(failures, `${failures.length} falha(s) no cartão mínimo:\n${failures.join('\n')}`).toEqual([]);
  });

  test('pills de categoria preservam padding e o título do Urbano tem folga em relação ao herói', async ({ page }) => {
    test.setTimeout(300_000);
    const failures: string[] = [];
    const pillFamilies = new Set(['apetite', 'delicado', 'bairro', 'confianca']);
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        if (pillFamilies.has(family.key)) {
          await page.goto(`/render-sample/${family.key}/${finish.key}?fixture=stress&scale=maximo`, { waitUntil: 'load' });
          await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
          const pill = await page.evaluate((familyKey) => {
            const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
            const selector =
              familyKey === 'apetite'
                ? '.f-apetite__category'
                : familyKey === 'delicado'
                  ? '.f-delicado__category'
                  : familyKey === 'bairro'
                    ? '.f-bairro__category'
                    : '.f-confianca__chip';
            const el = cover?.querySelector<HTMLElement>(selector);
            if (!el) return { error: `pill ausente (${selector})` };
            const style = getComputedStyle(el);
            return {
              paddingX: parseFloat(style.paddingLeft) + parseFloat(style.paddingRight),
              marginTop: parseFloat(style.marginTop),
              scrollWidth: el.scrollWidth,
              clientWidth: el.clientWidth,
              text: (el.textContent || '').trim(),
            };
          }, family.key);
          if ('error' in pill) failures.push(`${id}: ${pill.error}`);
          else {
            if (pill.paddingX < 24) failures.push(`${id}: pill "${pill.text}" com padding horizontal de ${pill.paddingX}px (mín. 24px)`);
            if (pill.scrollWidth > pill.clientWidth + 1) {
              failures.push(`${id}: pill "${pill.text}" cortando texto (${pill.scrollWidth} > ${pill.clientWidth})`);
            }
            if (family.key === 'delicado' && pill.marginTop < 8) failures.push(`${id}: pill do Delicado sem margem superior (${pill.marginTop}px)`);
          }
        }
        if (family.key === 'urbano') {
          await page.goto(`/render-sample/urbano/${finish.key}?fixture=short&scale=maximo`, { waitUntil: 'load' });
          await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
          const spacing = await page.evaluate(() => {
            const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
            const hero = cover?.querySelector<HTMLElement>('[data-cover-hero]');
            const name = cover?.querySelector<HTMLElement>('.f-urbano__name');
            if (!hero || !name) return { error: 'herói ou título ausente' };
            return { topGap: Math.round(name.getBoundingClientRect().top - hero.getBoundingClientRect().bottom) };
          });
          if ('error' in spacing) failures.push(`${id}: ${spacing.error}`);
          else {
            // O herói tem box-shadow de 10px para baixo; o título precisa de folga real (> ~20px do box do herói).
            if (spacing.topGap < 22) failures.push(`${id}: título do Urbano colado no herói (folga de ${spacing.topGap}px, mín. 22px)`);
          }
        }
      }
    }
    expect(failures, `${failures.length} falha(s) de pills/título:\n${failures.join('\n')}`).toEqual([]);
  });

  test('Apetite em 1 coluna mantém a capa fluida (sem padding de 600px)', async ({ page }) => {
    test.setTimeout(300_000);
    const failures: string[] = [];
    const apetite = CATALOG_FAMILIES.find((family) => family.key === 'apetite');
    if (!apetite) throw new Error('família apetite ausente');
    for (const finish of apetite.finishes) {
      const id = `apetite:${finish.key}`;
      await page.goto(`/render-sample/apetite/${finish.key}?fixture=short&scale=maximo&columns=1`, { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
      const layout = await inspectLayout(page);
      const problems = [...layout.issues, ...layout.clipped];
      if (problems.length > 0) failures.push(`[${id}] 1 coluna curto@maximo: ${problems.join(' | ')}`);
      const gap = await inspectCoverGap(page);
      if ('error' in gap) failures.push(`[${id}] 1 coluna: ${gap.error}`);
      else {
        if (gap.heroGap > 64) failures.push(`[${id}] 1 coluna: vão de ${gap.heroGap}px entre herói e identidade`);
        const maxGap = gap.heroCapped ? 480 : 64;
        if (gap.gap > maxGap) failures.push(`[${id}] 1 coluna: vão de ${gap.gap}px entre identidade e ações (máx. ${maxGap}px)`);
        if (gap.heroGap < -2 || gap.gap < -2) failures.push(`[${id}] 1 coluna: blocos sobrepostos (${gap.heroGap}/${gap.gap})`);
        if (gap.footerBottom !== null && gap.footerBottom > 1920 - 20) {
          failures.push(`[${id}] 1 coluna: rodapé invadindo a margem inferior (base ${gap.footerBottom})`);
        }
      }
    }
    expect(failures, `${failures.length} falha(s) no Apetite em 1 coluna:\n${failures.join('\n')}`).toEqual([]);
  });

  test('itens do catálogo usam foto 160x160 com texto e preço/botão alinhados ao topo', async ({ page }) => {
    test.setTimeout(600_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/render-sample/${family.key}/${finish.key}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = await page.evaluate(() => {
          const sizes = new Set<string>();
          const leftGaps: number[] = [];
          const sideGaps: number[] = [];
          const items = Array.from(document.querySelectorAll<HTMLElement>('.pdf-page[data-page-kind="catalog"] .tp-item'));
          for (const li of items) {
            const photo = li.querySelector<HTMLElement>('.tp-item__photo');
            if (!photo) continue;
            const pr = photo.getBoundingClientRect();
            sizes.add(`${Math.round(pr.width)}x${Math.round(pr.height)}`);
            const left = li.querySelector<HTMLElement>('.tp-item__left');
            const side = li.querySelector<HTMLElement>('.tp-item__side');
            if (left) leftGaps.push(Math.round(left.getBoundingClientRect().top - pr.top));
            if (side) sideGaps.push(Math.round(side.getBoundingClientRect().top - pr.top));
          }
          return { photos: sizes.size === 0 ? [] : Array.from(sizes), count: leftGaps.length, leftGaps, sideGaps };
        });
        if (report.photos.length === 0) {
          failures.push(`${id}: nenhum item com foto no catálogo`);
          continue;
        }
        if (report.photos.some((size) => size !== '160x160')) {
          failures.push(`${id}: foto do item em ${report.photos.join(', ')} (esperado 160x160)`);
        }
        const leftOff = report.leftGaps.filter((gap) => Math.abs(gap) > 1);
        if (leftOff.length > 0) {
          failures.push(`${id}: texto (tp-item__left) desalinhado do topo da foto (${leftOff.slice(0, 3).join(', ')}px)`);
        }
        const sideOff = report.sideGaps.filter((gap) => Math.abs(gap) > 1);
        if (sideOff.length > 0) {
          failures.push(`${id}: preço/botão (tp-item__side) desalinhado do topo da foto (${sideOff.slice(0, 3).join(', ')}px)`);
        }
      }
    }
    expect(failures, `${failures.length} falha(s) de foto/alinhamento do catálogo:\n${failures.join('\n')}`).toEqual([]);
  });
});
