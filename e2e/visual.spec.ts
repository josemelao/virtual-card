import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, uniqueEmail } from './helpers';

const screensDir = join(process.cwd(), 'test-results', 'screens');

/**
 * Captura telas para revisão visual. Rode com:
 *   $env:CAPTURE_UI=1; npx playwright test e2e/visual.spec.ts
 */
test.describe('Captura visual', () => {
  test.skip(!process.env.CAPTURE_UI, 'defina CAPTURE_UI=1 para capturar telas');

  test('telas principais em desktop e celular', async ({ browser }) => {
    test.setTimeout(180_000);
    mkdirSync(screensDir, { recursive: true });

    const desktop = await browser.newContext({ baseURL: 'http://localhost:3000', viewport: { width: 1440, height: 950 }, locale: 'pt-BR', acceptDownloads: true });
    const page = await desktop.newPage();

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: join(screensDir, '01-landing-desktop.png') });

    await page.goto('/modelos');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: join(screensDir, '26-modelos-desktop.png') });

    await page.goto('/criar-conta');
    await page.screenshot({ path: join(screensDir, '02-signup-desktop.png') });

    // Usuário real para as telas logadas
    const admin = adminClient();
    const email = uniqueEmail('visual');
    const { data: created } = await admin.auth.admin.createUser({ email, password: TEST_PASSWORD, email_confirm: true, user_metadata: { full_name: 'Marina Lojista' } });
    const userId = created.user?.id;

    try {
      await page.goto('/entrar');
      await page.getByLabel('E-mail').fill(email);
      await page.getByLabel('Senha', { exact: true }).fill(TEST_PASSWORD);
      await Promise.all([page.waitForURL(/\/cartoes/), page.getByRole('button', { name: 'Entrar', exact: true }).click()]);
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '03-dashboard-vazio.png') });

      await page.goto('/cartoes/novo');
      await page.getByRole('button', { name: /Beleza e estética/ }).click();
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '04-galeria.png') });
      await page.getByRole('button', { name: 'Ver modelo Urbano' }).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(screensDir, '05-modelo-modal.png') });
      await dialog.getByRole('button', { name: /Fechar/ }).last().click();

      await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Usar este modelo' }).click();
      await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '06-editor-modelo.png') });

      await page.getByRole('tab', { name: 'Identidade' }).click();
      await page.locator('#identity-name').fill('Studio Aurora');
      await page.locator('#identity-category').fill('Manicure & Estética');
      await page.locator('#identity-description').fill('Unhas e cílios com cuidado de verdade, no coração da Vila.');
      await page.waitForTimeout(1300);
      await page.screenshot({ path: join(screensDir, '07-editor-identidade.png') });

      await page.getByRole('tab', { name: 'Botões' }).click();
      await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');
      await page.getByRole('switch', { name: 'Ativar botão Instagram' }).click();
      await page.locator('#action-instagram-value').fill('@studio.aurora');
      await page.getByRole('switch', { name: 'Ativar botão Localização' }).click();
      await page.getByRole('tab', { name: 'Informações' }).click();
      await page.locator('#info-address').fill('Rua das Flores, 123 · Centro');
      await page.locator('#info-hours').fill('Seg a sáb · 9h às 19h');
      await page.locator('#info-notes').fill('Pix, débito e crédito em até 3x');
      await page.waitForTimeout(1200);

      await page.getByRole('tab', { name: 'Catálogo' }).click();
      await page.locator('#catalog-enabled').click();
      await page.getByLabel('Nome da categoria').fill('Unhas');
      await page.getByLabel('Nome do item').fill('Alongamento em gel');
      await page.getByLabel('Descrição').fill('Fibra de vidro, formato amendoado e acabamento impecável.');
      await page.getByLabel('Preço').fill('120,00');
      await page.getByRole('button', { name: 'Adicionar categoria' }).click();
      await page.getByLabel('Nome da categoria').nth(1).fill('Cílios & Sobrancelhas');
      await page.getByLabel('Nome do item').nth(1).fill('Volume brasileiro');
      await page.getByLabel('Descrição').nth(1).fill('Fios leves, efeito preenchido e natural.');
      await page.getByLabel('Preço').nth(1).fill('130,00');
      await page.waitForTimeout(1300);
      await page.screenshot({ path: join(screensDir, '08-editor-catalogo.png') });

      await page.getByRole('tab', { name: 'Modelo' }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(screensDir, '09-editor-modelo-preenchido.png') });

      await page.goto('/cartoes');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '10-dashboard-com-cartao.png') });

      // Versão web: publica o link pelo editor e captura o diálogo e a página pública.
      await page.getByRole('link', { name: 'Editar Studio Aurora' }).first().click();
      await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/);
      await page.getByRole('button', { name: 'Publicar link do cartão', exact: true }).click();
      const shareDialog = page.getByRole('dialog');
      await expect(shareDialog.getByText('Endereço disponível')).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(screensDir, '16-editor-publicar-link.png') });
      await shareDialog.getByRole('button', { name: 'Publicar página' }).click();
      await expect(shareDialog.getByText('Página publicada', { exact: true })).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(screensDir, '17-link-publicado-dialogo.png') });
      await shareDialog.getByRole('button', { name: 'Fechar', exact: true }).click();

      await page.goto('/c/studio-aurora');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '18-web-card-desktop.png') });

      // Amostra com sumário e catálogo em páginas (desktop)
      await page.goto('/web-sample/apetite/brasa');
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 4000))]);
      });
      await page.locator('.wc-action--catalog').click();
      await expect(page.locator('.wc-pagerLabel')).toHaveText(/Sumário/);
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(screensDir, '24-web-card-desktop-sumario.png') });
      await page.locator('.wc-indexItem').first().click();
      await expect(page.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'catalog');
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(screensDir, '25-web-card-desktop-catalogo.png') });

      await page.goto('/conta');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: join(screensDir, '11-conta.png'), fullPage: true });

      // Mobile
      const mobile = await browser.newContext({
        baseURL: 'http://localhost:3000',
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        locale: 'pt-BR',
        storageState: await desktop.storageState(),
      });
      const m = await mobile.newPage();
      await m.goto('/');
      await m.waitForLoadState('networkidle');
      await m.screenshot({ path: join(screensDir, '12-landing-mobile.png') });
      await m.goto('/cartoes');
      await m.waitForLoadState('networkidle');
      await m.screenshot({ path: join(screensDir, '13-dashboard-mobile.png') });
      await m.getByRole('link', { name: 'Editar Studio Aurora' }).first().click();
      await m.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/);
      await expect(m.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await m.waitForLoadState('networkidle');
      await m.screenshot({ path: join(screensDir, '14-editor-mobile.png') });
      await m.getByRole('button', { name: /Prévia/ }).click();
      await m.waitForTimeout(500);
      await m.screenshot({ path: join(screensDir, '15-editor-mobile-preview.png') });
      await m.goto('/c/studio-aurora');
      await m.waitForLoadState('networkidle');
      await m.evaluate(async () => {
        await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 4000))]);
      });
      await m.screenshot({ path: join(screensDir, '19-web-card-mobile.png') });
      await m.screenshot({ path: join(screensDir, '20-web-card-mobile-pagina-inteira.png'), fullPage: true });
      await m.getByRole('button', { name: 'Próxima página' }).click();
      await expect(m.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'index');
      await expect(m.locator('.wc-indexItem')).toHaveCount(2);
      await m.locator('.wc-indexItem').first().click();
      await expect(m.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'catalog');
      await m.waitForTimeout(350);
      await m.screenshot({ path: join(screensDir, '21-web-card-mobile-catalogo.png'), fullPage: true });

      // Sumário e catálogo na amostra de alimentação (rota de desenvolvimento com ENABLE_SAMPLE_RENDER=1)
      await m.goto('/web-sample/apetite/brasa');
      await m.waitForLoadState('networkidle');
      await m.evaluate(async () => {
        await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 4000))]);
      });
      await m.getByRole('button', { name: 'Próxima página' }).click();
      await expect(m.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'index');
      await m.waitForTimeout(350);
      await m.screenshot({ path: join(screensDir, '22-web-card-mobile-sumario.png'), fullPage: true });
      await m.locator('.wc-indexItem').nth(1).click();
      await expect(m.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'catalog');
      await m.waitForTimeout(350);
      await m.screenshot({ path: join(screensDir, '23-web-card-mobile-catalogo-pizzas.png'), fullPage: true });
      await mobile.close();
    } finally {
      await desktop.close();
      await deleteUserCompletely(userId, email);
    }
  });
});
