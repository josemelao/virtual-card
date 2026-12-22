import { expect, test, type Page } from '@playwright/test';
import {
  TEST_PASSWORD,
  adminClient,
  deleteUserCompletely,
  signInViaUi,
  uniqueEmail,
} from './helpers';

const LONG_DESCRIPTION =
  'Hambúrguer artesanal com carne bovina suculenta, queijo derretido, bacon crocante e molho especial da casa.';

async function waitSaved(page: Page) {
  await expect(page.getByText(/Salvo às|Tudo salvo/).first()).toBeVisible({ timeout: 15_000 });
}

test.describe('Editor — ajustes de identidade, prévia e banco de imagens', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  let email = '';
  let userId: string | null = null;

  test.afterAll(async () => {
    await deleteUserCompletely(userId, email);
  });

  test('prévia com zoom, frase editável, descrição inteira, escala de texto, foto gratuita com foco/zoom e preview mobile', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const admin = adminClient();
    email = uniqueEmail('tweaks');
    const { data: created, error: userError } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Tweaks' },
    });
    expect(userError).toBeNull();
    userId = created.user!.id;

    await signInViaUi(page, email, TEST_PASSWORD);
    await page.goto('/cartoes/novo');
    await page.getByRole('button', { name: /Alimentação/ }).click();
    await page.getByRole('button', { name: 'Ver modelo Apetite' }).click();
    const createDialog = page.getByRole('dialog');
    await createDialog.getByRole('button', { name: 'Usar este modelo' }).click();
    await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });

    // Layout em tela grande: painel e prévia dividem o espaço, sem a prévia gigante de antes.
    const aside = page.locator('main > aside');
    const asideBox = await aside.boundingBox();
    expect(asideBox).not.toBeNull();
    expect(asideBox!.width).toBeLessThanOrEqual(580);
    expect(asideBox!.width).toBeGreaterThan(430);
    const panelBox = await page.locator('main > div').first().boundingBox();
    expect(Math.abs(panelBox!.width - asideBox!.width)).toBeLessThan(190);

    // Zoom da prévia (1x -> 1,5x -> volta para ajustar).
    const previewZoom = page.locator('[data-preview-zoom]').first();
    await expect(previewZoom).toHaveAttribute('data-preview-zoom', '1');
    await page.getByRole('button', { name: 'Aumentar zoom' }).click();
    await page.getByRole('button', { name: 'Aumentar zoom' }).click();
    await expect(previewZoom).toHaveAttribute('data-preview-zoom', '1.5');
    await page.getByRole('button', { name: 'Redefinir zoom' }).click();
    await expect(previewZoom).toHaveAttribute('data-preview-zoom', '1');

    // Pílula verde das abas desliza até a aba clicada.
    const tabIndicator = page.locator('[data-tab-indicator]');
    const modelTab = page.getByRole('tab', { name: 'Modelo' });
    const indicatorBefore = await tabIndicator.boundingBox();
    expect(indicatorBefore).not.toBeNull();

    // Identidade
    const identityTab = page.getByRole('tab', { name: 'Identidade' });
    await identityTab.click();
    await expect(identityTab).toHaveAttribute('aria-selected', 'true');
    await page.waitForTimeout(380);
    const indicatorAfter = await tabIndicator.boundingBox();
    const identityTabBox = await identityTab.boundingBox();
    expect(indicatorAfter && identityTabBox).toBeTruthy();
    expect(Math.abs(indicatorAfter!.x - identityTabBox!.x)).toBeLessThan(3);
    expect(Math.abs(indicatorAfter!.width - identityTabBox!.width)).toBeLessThan(3);
    expect(Math.abs(indicatorAfter!.x - indicatorBefore!.x)).toBeGreaterThan(20);
    await expect(modelTab).toHaveAttribute('aria-selected', 'false');

    // Dicas viraram ajuda contextual (tooltip/popover) em vez de texto fixo embaixo do campo.
    await expect(page.getByText('Aparece como uma etiqueta para o cliente entender rápido o que você faz.')).toHaveCount(0);
    await page.locator('button[title="Ajuda: Categoria ou especialidade"]').click();
    await expect(page.getByRole('dialog', { name: 'Ajuda: Categoria ou especialidade' })).toContainText('Aparece como uma etiqueta');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Ajuda: Categoria ou especialidade' })).toHaveCount(0);

    await page.locator('#identity-name').fill('Burger do Bairro');
    await page.locator('#identity-description').fill(LONG_DESCRIPTION);
    const previewDesc = page.locator('.pdf-preview-scaler .tp-desc');
    await expect(previewDesc).toHaveText(LONG_DESCRIPTION);
    const fits = await previewDesc.evaluate((el) => el.scrollHeight <= el.clientHeight + 2);
    expect(fits, 'descrição de 120 caracteres não pode ficar cortada no cartão').toBe(true);

    // Frase de assinatura: padrão do Apetite -> personalizada -> vazia -> restaurada.
    const signatureInput = page.locator('#identity-signature');
    await expect(signatureInput).toHaveValue('feito com carinho, do jeitinho daqui');
    await expect(page.locator('.pdf-preview-scaler .f-apetite__script')).toHaveText('feito com carinho, do jeitinho daqui');
    await signatureInput.fill('Feito no capricho da Vila');
    await expect(page.locator('.pdf-preview-scaler .f-apetite__script')).toHaveText('Feito no capricho da Vila');
    await signatureInput.fill('');
    await expect(page.locator('.pdf-preview-scaler .f-apetite__script')).toHaveCount(0);
    await page.locator('button[title="Ajuda: Frase de assinatura"]').click();
    await page.getByRole('dialog', { name: 'Ajuda: Frase de assinatura' }).getByRole('button', { name: 'Usar frase padrão' }).click();
    await page.keyboard.press('Escape');
    await expect(signatureInput).toHaveValue('feito com carinho, do jeitinho daqui');
    await signatureInput.fill('Feito no capricho da Vila');

    // Presets de escala de texto: Amplo é o padrão; Maior e Máximo ampliam a tipografia.
    await expect(page.getByRole('radio', { name: 'Amplo', exact: true })).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.pdf-preview-scaler [data-text-scale]').first()).toHaveAttribute('data-text-scale', 'amplo');
    const baseFont = await previewDesc.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    await page.getByRole('radio', { name: 'Maior', exact: true }).click();
    await expect(page.locator('.pdf-preview-scaler [data-text-scale]').first()).toHaveAttribute('data-text-scale', 'maior');
    const maiorFont = await previewDesc.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(maiorFont).toBeGreaterThan(baseFont * 1.1);
    await page.getByRole('radio', { name: 'Máximo', exact: true }).click();
    await expect(page.locator('.pdf-preview-scaler [data-text-scale]').first()).toHaveAttribute('data-text-scale', 'maximo');
    const maxFont = await previewDesc.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(maxFont).toBeGreaterThan(maiorFont * 1.1);
    await page.getByRole('radio', { name: 'Amplo', exact: true }).click();
    await expect(page.locator('.pdf-preview-scaler [data-text-scale]').first()).toHaveAttribute('data-text-scale', 'amplo');

    // Banco de fotos gratuitas em modal: escolhe a foto, o modal fecha e o ajuste fica inline na Identidade.
    await page.getByRole('button', { name: 'Escolher foto', exact: true }).click();
    const coverDialog = page.getByRole('dialog');
    await expect(coverDialog.getByRole('heading', { name: 'Foto de capa' })).toBeVisible();
    await expect(coverDialog.getByRole('tab', { name: 'Ajustar', exact: true })).toHaveCount(0);
    await coverDialog.getByRole('button', { name: 'Usar foto gratuita Alimentação' }).click();
    await expect(coverDialog).toHaveCount(0);
    const coverPreview = page.locator('.pdf-preview-scaler [data-cover-photo]').first();
    await expect(coverPreview).toHaveAttribute('src', /\/storage\/v1\/object\/sign\/card-assets\//);

    // Ajuste inline (sem modal): foco pelo teclado e zoom refletem ao vivo na prévia ao lado.
    const adjust = page.locator('#editor-panel [data-cover-adjust]');
    await expect(adjust).toBeVisible();
    await expect(page.locator('[data-compact-preview]')).toBeHidden();
    await adjust.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(coverPreview).toHaveAttribute('style', /object-position: 56% 50%/);
    const range = page.locator('#editor-panel #cover-zoom');
    await range.focus();
    for (let index = 0; index < 10; index++) await range.press('ArrowRight');
    await expect(range).toHaveValue('1.5');
    await expect(coverPreview).toHaveAttribute('style', /scale\(1\.5\)/);
    await expect(page.getByAltText('Prévia de enviar foto de capa')).toBeVisible();
    await waitSaved(page);

    // Persistência após recarregar.
    await page.reload();
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await expect(page.locator('#identity-signature')).toHaveValue('Feito no capricho da Vila');
    await expect(page.getByRole('radio', { name: 'Amplo', exact: true })).toHaveAttribute('aria-checked', 'true');
    const reloadedCover = page.locator('.pdf-preview-scaler [data-cover-photo]').first();
    await expect(reloadedCover).toHaveAttribute('style', /object-position: 56% 50%/);
    await expect(reloadedCover).toHaveAttribute('style', /scale\(1\.5\)/);
    await expect(page.locator('.pdf-preview-scaler .f-apetite__script')).toHaveText('Feito no capricho da Vila');
    await expect(page.locator('#editor-panel [data-cover-adjust]')).toBeVisible();

    // Em tela menor, o ajuste inline mostra um preview compacto do cartão acima dos controles, sincronizado.
    await page.setViewportSize({ width: 390, height: 844 });
    const compactPreview = page.locator('[data-compact-preview]');
    await expect(compactPreview).toBeVisible();
    const compactCover = compactPreview.locator('[data-cover-photo]');
    await expect(compactCover).toHaveAttribute('style', /object-position: 56% 50%/);
    await expect(compactCover).toHaveAttribute('style', /scale\(1\.5\)/);
    await page.locator('#editor-panel [data-cover-adjust]').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(compactCover).toHaveAttribute('style', /object-position: 53% 50%/);
    await page.keyboard.press('ArrowRight');
    await expect(compactCover).toHaveAttribute('style', /object-position: 56% 50%/);

    // Em tela menor, o botão "Prévia" fica rotulado e abre a prévia em tela cheia com zoom.
    const previewButton = page.getByRole('button', { name: 'Ver Prévia do cartão' });
    await expect(previewButton).toBeVisible();
    await expect(previewButton).toContainText('Prévia');
    await previewButton.click();
    const mobileDialog = page.getByRole('dialog', { name: 'Prévia do cartão' });
    await expect(mobileDialog).toBeVisible();
    await expect(mobileDialog.getByRole('button', { name: 'Aumentar zoom' })).toBeVisible();
    await mobileDialog.getByRole('button', { name: 'Fechar prévia' }).click();
    await expect(mobileDialog).toHaveCount(0);
  });
});
