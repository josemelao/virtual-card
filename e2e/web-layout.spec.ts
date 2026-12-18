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

interface WebLayoutReport {
  innerWidth: number;
  scrollWidth: number;
  actions: { count: number; minHeight: number; bad: string[] };
  chips: string[];
  catalogIds: string[];
  anchorsOk: boolean;
  items: number;
  itemCtas: { count: number; minHeight: number; bad: string[] };
  nameClipped: boolean;
  fonts: string;
}

async function measure(page: Page): Promise<WebLayoutReport> {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const round = (n: number) => Math.round(n * 10) / 10;
    const outOfViewport = (el: Element, tolerance = 1) => {
      const r = el.getBoundingClientRect();
      return r.left < -tolerance || r.right > vw + tolerance;
    };

    const actions = Array.from(document.querySelectorAll<HTMLElement>('.wc-action'));
    const actionBad = actions
      .filter((el) => outOfViewport(el) || el.getBoundingClientRect().height < 48)
      .map((el) => `${el.dataset.action ?? '?'} h=${round(el.getBoundingClientRect().height)}`);
    const labels = Array.from(document.querySelectorAll<HTMLElement>('.wc-actionLabel'));
    for (const label of labels) {
      const r = label.getBoundingClientRect();
      if (r.width < 20 || r.height < 12) actionBad.push(`rótulo pequeno: ${label.textContent}`);
    }

    const chips = Array.from(document.querySelectorAll<HTMLAnchorElement>('.wc-chips .wc-chip'));
    const chipHrefs = chips.map((chip) => chip.getAttribute('href') ?? '');
    const catalogIds = chipHrefs.map((href) => href.replace(/^#/, ''));
    const anchorsOk = catalogIds.length > 0 && catalogIds.every((anchor) => anchor.length > 0 && document.getElementById(anchor) !== null);

    const itemCtas = Array.from(document.querySelectorAll<HTMLElement>('.wc-itemCta'));
    const itemBad = itemCtas
      .filter((el) => outOfViewport(el) || el.getBoundingClientRect().height < 36)
      .map((el) => `${el.textContent ?? '?'} h=${round(el.getBoundingClientRect().height)}`);
    const itemNames = Array.from(document.querySelectorAll<HTMLElement>('.wc-itemName'));
    for (const name of itemNames) {
      if (name.getBoundingClientRect().width < 40) itemBad.push(`nome espremido: ${name.textContent}`);
    }

    const name = document.querySelector<HTMLElement>('.wc-name');
    const nameClipped = !name || name.scrollWidth > name.clientWidth + 2;

    return {
      innerWidth: vw,
      scrollWidth: document.documentElement.scrollWidth,
      actions: {
        count: actions.length,
        minHeight: Math.min(...actions.map((el) => el.getBoundingClientRect().height)),
        bad: actionBad,
      },
      chips: chipHrefs,
      catalogIds,
      anchorsOk,
      items: document.querySelectorAll('.wc-item').length,
      itemCtas: {
        count: itemCtas.length,
        minHeight: itemCtas.length ? Math.min(...itemCtas.map((el) => el.getBoundingClientRect().height)) : 0,
        bad: itemBad,
      },
      nameClipped,
      fonts: document.fonts.status,
    };
  });
}

test.describe('Versão web — matriz dos 48 modelos no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('48 combinações sem estouro horizontal, com botões e catálogo tocáveis', async ({ page }) => {
    test.setTimeout(300_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/web-sample/${family.key}/${finish.key}`, { waitUntil: 'load', timeout: 60_000 });
        await page.evaluate(async () => {
          await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);
        });
        const r = await measure(page);

        if (r.scrollWidth > r.innerWidth + 1) failures.push(`${id}: rolagem horizontal (${r.scrollWidth} > ${r.innerWidth})`);
        if (r.nameClipped) failures.push(`${id}: nome do negócio cortado`);
        if (r.actions.count < 3) failures.push(`${id}: poucos botões de ação (${r.actions.count})`);
        if (r.actions.bad.length) failures.push(`${id}: ações fora do padrão — ${r.actions.bad.join(', ')}`);
        if (r.chips.length !== 3) failures.push(`${id}: esperava 3 chips de categoria, veio ${r.chips.length}`);
        if (!r.anchorsOk || r.catalogIds.length !== r.chips.length) failures.push(`${id}: âncoras de categoria inválidas (${r.catalogIds.join(', ')})`);
        if (r.items !== EXPECTED_ITEMS[family.key]) failures.push(`${id}: esperava ${EXPECTED_ITEMS[family.key]} itens, vieram ${r.items}`);
        if (r.itemCtas.count !== r.items) failures.push(`${id}: ${r.itemCtas.count} botões de item para ${r.items} itens`);
        if (r.itemCtas.bad.length) failures.push(`${id}: botões/itens fora do padrão — ${r.itemCtas.bad.slice(0, 4).join(', ')}`);
        if (r.fonts !== 'loaded') failures.push(`${id}: fontes não carregaram (${r.fonts})`);
      }
    }

    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });

  test('conteúdo de estresse (nome no limite, 6 categorias, 40 itens) não quebra nenhuma família', async ({ page }) => {
    test.setTimeout(240_000);
    const failures: string[] = [];

    for (const family of CATALOG_FAMILIES) {
      const finish = family.finishes[0].key;
      const id = family.key;
      await page.goto(`/web-sample/${family.key}/${finish}?fixture=stress`, { waitUntil: 'load', timeout: 60_000 });
      await page.evaluate(async () => {
        await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);
      });
      const r = await measure(page);
      if (r.scrollWidth > r.innerWidth + 1) failures.push(`${id}: rolagem horizontal (${r.scrollWidth} > ${r.innerWidth})`);
      if (r.nameClipped) failures.push(`${id}: nome cortado`);
      if (r.actions.count !== 6) failures.push(`${id}: esperava 6 botões (5 + catálogo), veio ${r.actions.count}`);
      if (r.actions.bad.length) failures.push(`${id}: ações — ${r.actions.bad.join(', ')}`);
      if (r.chips.length !== 6) failures.push(`${id}: esperava 6 chips, veio ${r.chips.length}`);
      if (r.items !== 40) failures.push(`${id}: esperava 40 itens, veio ${r.items}`);
      if (r.itemCtas.count !== 40) failures.push(`${id}: esperava 40 botões de item, veio ${r.itemCtas.count}`);
      if (r.itemCtas.bad.length) failures.push(`${id}: itens — ${r.itemCtas.bad.slice(0, 4).join(', ')}`);
    }

    expect(failures, `${failures.length} falha(s):\n${failures.join('\n')}`).toEqual([]);
  });

  test('clique em chip e em botão de catálogo usa âncoras reais e o layout de desktop fica centralizado', async ({ page }) => {
    await page.goto('/web-sample/apetite/brasa', { waitUntil: 'load' });

    // CTA "Ver menu" é uma âncora interna para #catalogo (sem JS).
    const cta = page.locator('.wc-action--catalog');
    await expect(cta).toHaveAttribute('href', '#catalogo');
    await cta.click();
    await expect(page).toHaveURL(/#catalogo$/);
    await expect(page.locator('#catalogo')).toBeInViewport();

    // Chip leva à seção da categoria correspondente.
    const chip = page.locator('.wc-chip').nth(1);
    const targetHref = await chip.getAttribute('href');
    expect(targetHref).toMatch(/^#wc-cat-/);
    await chip.click();
    await expect(page).toHaveURL(new RegExp(`${targetHref}$`));

    // Botões de ação e de item são links reais (não dependem de JS).
    const actionHref = await page.locator('.wc-action[data-action="whatsapp"]').getAttribute('href');
    expect(actionHref).toContain('https://wa.me/5511912345678?text=');
    await expect(page.locator('.wc-action[data-action="whatsapp"]')).toHaveAttribute('target', '_blank');
    const itemLink = page.locator('.wc-itemCta').first();
    expect(await itemLink.getAttribute('href')).toContain('https://wa.me/5511912345678?text=');
    expect(await itemLink.getAttribute('target')).toBe('_blank');

    // No desktop, a página vira uma coluna central de 600px.
    await page.setViewportSize({ width: 1280, height: 900 });
    const shell = await page.locator('.wc-shell').boundingBox();
    expect(shell).not.toBeNull();
    expect(shell!.width).toBeLessThanOrEqual(601);
    expect(Math.abs(shell!.x - (1280 - shell!.width) / 2)).toBeLessThan(2);
  });
});
