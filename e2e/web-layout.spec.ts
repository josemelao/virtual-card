import { expect, test, type Page } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

const EXPECTED_ITEMS: Record<string, number> = {
  editorial: 9,
  noir: 9,
  delicado: 9,
  cristal: 9,
  confianca: 11,
  rota: 11,
  bairro: 11,
  tecnico: 11,
  apetite: 12,
  urbano: 12,
  cafe: 8,
  forno: 10,
};

interface SlideReport {
  kind: string;
  pageIndex: number;
  total: number;
  scrollWidth: number;
  innerWidth: number;
  nameClipped: boolean;
  actions: { count: number; minHeight: number; bad: string[] };
  chips: number;
  anchors: string[];
  indexEntries: number;
  items: number;
  itemNames: string[];
  ctas: { count: number; minHeight: number; badCount: number };
  descs: number;
  descClipped: number;
  pager: { label: string; buttonsOk: boolean };
  fonts: string;
}

async function measureSlide(page: Page): Promise<SlideReport> {
  return page.evaluate(() => {
    const card = document.querySelector<HTMLElement>('[data-web-card]')!;
    const vw = window.innerWidth;
    const root = card.querySelector<HTMLElement>('.wc-slide')!;
    const outside = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return rect.left < -1 || rect.right > vw + 1;
    };
    const actions = Array.from(root.querySelectorAll<HTMLElement>('.wc-action'));
    const name = root.querySelector<HTMLElement>('.wc-name');
    const chips = Array.from(root.querySelectorAll<HTMLButtonElement>('.wc-chip'));
    const anchors = Array.from(root.querySelectorAll<HTMLElement>('.wc-cat[id]')).map((el) => el.id);
    const items = Array.from(root.querySelectorAll<HTMLElement>('.wc-item'));
    const ctas = Array.from(root.querySelectorAll<HTMLElement>('.wc-itemCta'));
    const descs = Array.from(root.querySelectorAll<HTMLElement>('.wc-itemDesc'));
    const pagerLabel = document.querySelector('.wc-pagerLabel')?.textContent?.trim() ?? '';
    const pagerBtns = Array.from(document.querySelectorAll<HTMLElement>('.wc-pagerBtn'));
    return {
      kind: card.dataset.pageKind ?? '',
      pageIndex: Number(card.dataset.pageIndex ?? 0),
      total: Number(/de (\d+)$/.exec(pagerLabel)?.[1] ?? 1),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: vw,
      nameClipped: name ? name.scrollWidth > name.clientWidth + 2 : false,
      actions: {
        count: actions.length,
        minHeight: actions.length ? Math.min(...actions.map((el) => el.getBoundingClientRect().height)) : 0,
        bad: actions
          .filter((el) => outside(el) || el.getBoundingClientRect().height < 48)
          .map((el) => `${el.dataset.action ?? '?'} h=${Math.round(el.getBoundingClientRect().height)}`),
      },
      chips: chips.length,
      anchors,
      indexEntries: root.querySelectorAll('.wc-indexItem').length,
      items: items.length,
      itemNames: items.map((el) => el.querySelector('.wc-itemName')?.textContent?.trim() ?? ''),
      ctas: {
        count: ctas.length,
        minHeight: ctas.length ? Math.min(...ctas.map((el) => el.getBoundingClientRect().height)) : 0,
        badCount: ctas.filter((el) => outside(el) || el.getBoundingClientRect().height < 36).length,
      },
      descs: descs.length,
      descClipped: descs.filter((el) => el.scrollHeight > el.clientHeight + 2).length,
      pager: { label: pagerLabel, buttonsOk: pagerBtns.every((el) => el.getBoundingClientRect().height >= 40) },
      fonts: document.fonts.status,
    };
  });
}

async function waitFonts(page: Page) {
  await page.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);
  });
}

async function goNext(page: Page) {
  const before = await page.locator('[data-web-card]').getAttribute('data-page-index');
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(page.locator('[data-web-card]')).not.toHaveAttribute('data-page-index', before ?? '', { timeout: 5000 });
}

test.describe('Versão web em páginas — matriz dos 48 modelos no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('48 combinações navegam pela capa, sumário e catálogo sem estouro e com botões tocáveis', async ({ page }) => {
    test.setTimeout(420_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/web-sample/${family.key}/${finish.key}`, { waitUntil: 'load', timeout: 60_000 });
        await waitFonts(page);
        const cover = await measureSlide(page);
        if (cover.kind !== 'cover' || cover.pageIndex !== 0) failures.push(`${id}: não abriu na capa (${cover.kind}/${cover.pageIndex})`);
        if (cover.scrollWidth > cover.innerWidth + 1) failures.push(`${id}: capa com rolagem horizontal (${cover.scrollWidth} > ${cover.innerWidth})`);
        if (cover.nameClipped) failures.push(`${id}: nome do negócio cortado na capa`);
        if (cover.actions.count < 3) failures.push(`${id}: poucos botões na capa (${cover.actions.count})`);
        if (cover.actions.bad.length) failures.push(`${id}: botões fora do padrão — ${cover.actions.bad.join(', ')}`);
        if (!cover.pager.buttonsOk) failures.push(`${id}: botões do paginador pequenos`);
        if (cover.fonts !== 'loaded') failures.push(`${id}: fontes não carregaram (${cover.fonts})`);

        const total = cover.total;
        let totalItems = 0;
        let totalCtas = 0;
        let catalogSlides = 0;
        let indexSlides = 0;
        const anchors = new Set<string>();
        const kinds = [cover.kind];

        for (let step = 1; step < total; step++) {
          await goNext(page);
          const slide = await measureSlide(page);
          kinds.push(slide.kind);
          if (slide.pageIndex !== step) failures.push(`${id}: esperava página ${step}, veio ${slide.pageIndex}`);
          if (slide.scrollWidth > slide.innerWidth + 1) failures.push(`${id}: página ${step + 1} (${slide.kind}) com rolagem horizontal (${slide.scrollWidth} > ${slide.innerWidth})`);
          if (!slide.pager.buttonsOk) failures.push(`${id}: paginador pequeno na página ${step + 1}`);
          if (slide.kind === 'index') {
            indexSlides++;
            if (slide.indexEntries !== 3) failures.push(`${id}: sumário com ${slide.indexEntries} entradas (esperado 3)`);
          }
          if (slide.kind === 'catalog') {
            catalogSlides++;
            if (slide.chips !== 3) failures.push(`${id}: página de catálogo com ${slide.chips} chips (esperado 3)`);
            for (const anchor of slide.anchors) anchors.add(anchor);
            totalItems += slide.items;
            totalCtas += slide.ctas.count;
            if (slide.ctas.count !== slide.items) failures.push(`${id}: ${slide.ctas.count} botões de item para ${slide.items} itens`);
            if (slide.ctas.badCount) failures.push(`${id}: ${slide.ctas.badCount} botão(ões) de item fora do padrão`);
            if (slide.ctas.count && slide.ctas.minHeight < 36) failures.push(`${id}: botão de item com altura ${slide.ctas.minHeight}`);
            if (slide.descClipped) failures.push(`${id}: ${slide.descClipped} descrição(ões) de item cortada(s)`);
            if (slide.itemNames.some((name) => name.length === 0)) failures.push(`${id}: item sem nome renderizado`);
          }
        }

        if (catalogSlides === 0) failures.push(`${id}: nenhuma página de catálogo`);
        if (totalItems !== EXPECTED_ITEMS[family.key]) failures.push(`${id}: esperava ${EXPECTED_ITEMS[family.key]} itens, vieram ${totalItems}`);
        if (totalCtas !== totalItems) failures.push(`${id}: ${totalCtas} botões de item para ${totalItems} itens`);
        if (anchors.size !== 3) failures.push(`${id}: âncoras de categoria únicas = ${anchors.size} (${[...anchors].join(', ')})`);
        if (total > 3 && indexSlides !== 1) failures.push(`${id}: ${total} páginas sem exatamente um sumário (kinds: ${kinds.join(', ')})`);
      }
    }

    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });

  test('conteúdo de estresse (nome no limite, 6 categorias, 40 itens) não quebra nenhuma família', async ({ page }) => {
    test.setTimeout(360_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      const finish = family.finishes[0].key;
      const id = family.key;
      await page.goto(`/web-sample/${family.key}/${finish}?fixture=stress`, { waitUntil: 'load', timeout: 60_000 });
      await waitFonts(page);
      const cover = await measureSlide(page);
      if (cover.scrollWidth > cover.innerWidth + 1) failures.push(`${id}: capa com rolagem horizontal`);
      if (cover.nameClipped) failures.push(`${id}: nome cortado na capa`);
      if (cover.actions.count !== 6) failures.push(`${id}: esperava 6 botões (5 + catálogo), veio ${cover.actions.count}`);
      if (cover.actions.bad.length) failures.push(`${id}: botões — ${cover.actions.bad.join(', ')}`);

      const total = cover.total;
      if (total > 10) failures.push(`${id}: ${total} páginas (máx. 10)`);
      let totalItems = 0;
      let totalCtas = 0;
      let indexSlides = 0;
      const anchors = new Set<string>();
      for (let step = 1; step < total; step++) {
        await goNext(page);
        const slide = await measureSlide(page);
        if (slide.scrollWidth > slide.innerWidth + 1) failures.push(`${id}: página ${step + 1} com rolagem horizontal`);
        if (slide.kind === 'index') {
          indexSlides++;
          if (slide.indexEntries !== 6) failures.push(`${id}: sumário com ${slide.indexEntries} entradas (esperado 6)`);
        }
        if (slide.kind === 'catalog') {
          if (slide.chips !== 6) failures.push(`${id}: ${slide.chips} chips (esperado 6)`);
          for (const anchor of slide.anchors) anchors.add(anchor);
          totalItems += slide.items;
          totalCtas += slide.ctas.count;
          if (slide.ctas.count !== slide.items) failures.push(`${id}: ${slide.ctas.count} CTAs de item para ${slide.items} itens`);
          if (slide.ctas.badCount) failures.push(`${id}: CTA de item fora do padrão`);
          if (slide.descClipped) failures.push(`${id}: descrição de item cortada`);
        }
      }
      if (totalItems !== 40) failures.push(`${id}: esperava 40 itens, vieram ${totalItems}`);
      if (totalCtas !== 40) failures.push(`${id}: esperava 40 botões de item, vieram ${totalCtas}`);
      if (anchors.size !== 6) failures.push(`${id}: ${anchors.size} âncoras de categoria (esperado 6)`);
      if (indexSlides !== 1) failures.push(`${id}: esperava 1 sumário, veio ${indexSlides}`);
    }

    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });

  test('CTA abre o sumário, índice e chips navegam entre páginas, itens têm preço/botão à direita e desktop fica centralizado', async ({ page }) => {
    await page.goto('/web-sample/apetite/brasa', { waitUntil: 'load' });
    await waitFonts(page);
    const card = page.locator('[data-web-card]');
    const pagerLabel = page.locator('.wc-pagerLabel');
    await expect(card).toHaveAttribute('data-page-kind', 'cover');
    await expect(pagerLabel).toHaveText('Capa · 1 de 4');

    // CTA do catálogo é um botão real que leva ao sumário (sem mudar a URL).
    const catalogCta = page.locator('.wc-action--catalog');
    expect(await catalogCta.evaluate((el) => el.tagName)).toBe('BUTTON');
    await catalogCta.click();
    await expect(card).toHaveAttribute('data-page-kind', 'index');
    await expect(pagerLabel).toHaveText('Sumário · 2 de 4');
    await expect(page).toHaveURL(/\/web-sample\/apetite\/brasa$/);

    const indexItems = page.locator('.wc-indexItem');
    await expect(indexItems).toHaveCount(3);
    await expect(indexItems.nth(0)).toContainText('Hambúrgueres');
    await expect(indexItems.nth(1)).toContainText('Pizzas');
    await expect(indexItems.nth(2)).toContainText('Bebidas');

    // Entrada do sumário abre a página onde a categoria começa.
    await indexItems.nth(1).click();
    await expect(card).toHaveAttribute('data-page-kind', 'catalog');
    await expect(pagerLabel).toHaveText('Catálogo · 3 de 4');
    await expect(page.locator('.wc-catName').filter({ hasText: 'Pizzas' }).first()).toBeVisible();
    await expect(page.locator('.wc-chip').filter({ hasText: 'Pizzas' })).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.wc-chip').filter({ hasText: 'Bebidas' })).not.toHaveAttribute('aria-current', 'true');

    // Itens no celular: nome e preço no topo, descrição inteira e botão empilhado (legível em 390px).
    const firstItem = page.locator('.wc-item').first();
    const itemDesc = firstItem.locator('.wc-itemDesc');
    await expect(itemDesc).not.toBeEmpty();
    const mobileDescBox = await itemDesc.boundingBox();
    const mobilePriceBox = await firstItem.locator('.wc-itemPrice').boundingBox();
    const mobileCtaBox = await firstItem.locator('.wc-itemCta').boundingBox();
    expect(mobileDescBox && mobilePriceBox && mobileCtaBox).toBeTruthy();
    expect(mobilePriceBox!.y).toBeLessThan(mobileDescBox!.y);
    expect(mobileCtaBox!.y).toBeGreaterThan(mobileDescBox!.y + mobileDescBox!.height - 1);
    expect(mobileDescBox!.width).toBeGreaterThan(200);
    const itemCta = firstItem.locator('.wc-itemCta');
    expect(await itemCta.getAttribute('href')).toContain('https://wa.me/5511912345678?text=');
    expect(await itemCta.getAttribute('target')).toBe('_blank');

    // Chip leva à página da outra categoria (continuação em bloco próprio).
    await page.locator('.wc-chip').filter({ hasText: 'Bebidas' }).click();
    await expect(pagerLabel).toHaveText('Catálogo · 4 de 4');
    await expect(page.locator('.wc-catName').filter({ hasText: 'Bebidas' })).toBeVisible();
    const drinksSection = page.locator('.wc-cat').filter({ hasText: 'Bebidas' });
    await expect(drinksSection).toHaveAttribute('id', /^wc-cat-/);
    await expect(page.locator('.wc-chip').filter({ hasText: 'Bebidas' })).toHaveAttribute('aria-current', 'true');
    await expect(page).toHaveURL(/\/web-sample\/apetite\/brasa$/);

    // Navegação anterior/próxima.
    await expect(page.getByRole('button', { name: 'Próxima página' })).toBeDisabled();
    await page.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Catálogo · 3 de 4');
    await page.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Sumário · 2 de 4');
    await page.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Capa · 1 de 4');
    await expect(page.getByRole('button', { name: 'Página anterior' })).toBeDisabled();

    // No desktop, a página vira uma coluna central de até 600px e o item usa a coluna da direita (preço acima do botão).
    await page.locator('.wc-action--catalog').click();
    await page.locator('.wc-indexItem').first().click();
    await expect(card).toHaveAttribute('data-page-kind', 'catalog');
    await page.setViewportSize({ width: 1280, height: 900 });
    const shell = await page.locator('.wc-shell').boundingBox();
    expect(shell).not.toBeNull();
    expect(shell!.width).toBeLessThanOrEqual(601);
    expect(Math.abs(shell!.x - (1280 - shell!.width) / 2)).toBeLessThan(2);
    const desktopItem = page.locator('.wc-item').first();
    const desktopDescBox = await desktopItem.locator('.wc-itemDesc').boundingBox();
    const desktopPriceBox = await desktopItem.locator('.wc-itemPrice').boundingBox();
    const desktopCtaBox = await desktopItem.locator('.wc-itemCta').boundingBox();
    expect(desktopDescBox && desktopPriceBox && desktopCtaBox).toBeTruthy();
    expect(desktopPriceBox!.x).toBeGreaterThan(desktopDescBox!.x + desktopDescBox!.width - 1);
    expect(desktopCtaBox!.x).toBeGreaterThan(desktopDescBox!.x + desktopDescBox!.width - 1);
    expect(desktopPriceBox!.y).toBeLessThan(desktopCtaBox!.y);
  });
});
