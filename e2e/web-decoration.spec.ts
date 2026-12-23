import { expect, test } from '@playwright/test';
import { CATALOG_FAMILIES } from '../src/templates/catalog-data';

async function waitFonts(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);
  });
}

const NEW_MODELS = [
  { family: 'pulso', finish: 'neon', texts: ['.wc-modelBadge', 'Disponível para projetos'] },
  { family: 'estudio', finish: 'galeria', texts: ['.wc-modelKicker', 'Portfólio'] },
  { family: 'assinatura', finish: 'marinho', texts: ['.wc-modelKicker', 'Consultoria estratégica'] },
  { family: 'cuidado', finish: 'sereno', texts: ['.wc-modelBadge', 'Agendamento online'] },
  { family: 'atelie', finish: 'kraft', texts: ['.wc-modelTag', 'Feito à mão'] },
  { family: 'rota-movel', finish: 'laranja', texts: ['.wc-modelBadge', 'Atende em domicílio'] },
] as const;

test.describe('Cartão web — acabamento das novas identidades e fontes', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('6 modelos novos: mídia preenche o herói com moldura/decoração e microtextos visíveis', async ({ page }) => {
    test.setTimeout(180_000);
    for (const model of NEW_MODELS) {
      await page.goto(`/web-sample/${model.family}/${model.finish}`, { waitUntil: 'load' });
      await waitFonts(page);

      const card = page.locator('[data-web-card]');
      await expect(card).toHaveAttribute('data-family', model.family);
      const [selector, expectedText] = model.texts;
      await expect(page.locator(selector).first(), `${model.family}: microtexto ${selector}`).toContainText(expectedText);

      const geometry = await page.evaluate(() => {
        const hero = document.querySelector<HTMLElement>('.wc-hero')!;
        const media = document.querySelector<HTMLElement>('.wc-heroMedia')!;
        const heroRect = hero.getBoundingClientRect();
        const mediaRect = media.getBoundingClientRect();
        const style = getComputedStyle(media);
        return {
          heroWidth: heroRect.width,
          heroHeight: heroRect.height,
          mediaWidth: mediaRect.width,
          mediaHeight: mediaRect.height,
          bottomGap: heroRect.bottom - mediaRect.bottom,
          borderRadius: parseFloat(style.borderRadius) || 0,
          overflow: style.overflow,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        };
      });

      expect(geometry.scrollWidth, `${model.family}: overflow horizontal`).toBeLessThanOrEqual(geometry.innerWidth + 1);
      expect(geometry.mediaWidth, `${model.family}: mídia larga`).toBeGreaterThan(geometry.heroWidth * 0.5);
      expect(geometry.mediaHeight, `${model.family}: mídia preenchendo o herói`).toBeGreaterThan(geometry.heroHeight * 0.68);
      expect(geometry.bottomGap, `${model.family}: vão embaixo da mídia`).toBeLessThanOrEqual(64);
      expect(geometry.overflow, `${model.family}: recorte da mídia`).toBe('hidden');
      expect(geometry.borderRadius, `${model.family}: moldura arredondada`).toBeGreaterThan(0);
    }
  });

  test('título da capa usa a fonte e o peso do acabamento nas 72 combinações (inclui Baloo 2 e cat-bold)', async ({ page }) => {
    test.setTimeout(420_000);
    const failures: string[] = [];
    for (const family of CATALOG_FAMILIES) {
      for (const finish of family.finishes) {
        const id = `${family.key}:${finish.key}`;
        await page.goto(`/web-sample/${family.key}/${finish.key}`, { waitUntil: 'load', timeout: 60_000 });
        await waitFonts(page);
        const result = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('.wc')!;
          const name = document.querySelector<HTMLElement>('.wc-name')!;
          const root = getComputedStyle(card);
          const computed = getComputedStyle(name);
          const firstFamily = computed.fontFamily.split(',')[0]?.trim().replace(/^["']|["']$/g, '') ?? '';
          const expectedFamily = root.getPropertyValue('--font-heading').trim().replace(/^["']|["']$/g, '');
          return {
            family: firstFamily,
            expectedFamily,
            weight: Number(computed.fontWeight),
            expectedWeight: Number(root.getPropertyValue('--fw-heading').trim()),
            transform: computed.textTransform,
          };
        });
        if (result.family.toLowerCase() !== result.expectedFamily.toLowerCase()) {
          failures.push(`${id}: fonte "${result.family}" (esperado "${result.expectedFamily}")`);
        }
        if (result.weight !== result.expectedWeight) {
          failures.push(`${id}: peso ${result.weight} (esperado ${result.expectedWeight})`);
        }
        if (['pulso', 'cristal', 'tecnico', 'confianca'].includes(family.key) && result.transform !== 'none') {
          failures.push(`${id}: caixa alta indevida (${result.transform})`);
        }
      }
    }
    expect(failures, `${failures.length} problema(s):\n${failures.join('\n')}`).toEqual([]);
  });
});
