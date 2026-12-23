import { expect, test, type Page } from '@playwright/test';
import {
  TEST_PASSWORD,
  adminClient,
  deleteUserCompletely,
  inspectPdf,
  signInViaUi,
  uniqueEmail,
} from './helpers';

const LONG_ITEM_DESCRIPTION =
  'Pão brioche, hambúrguer de 180g na chapa, queijo cheddar derretido, alface, tomate, cebola caramelizada e molho especial da casa.';

async function waitSaved(page: Page) {
  await expect(page.getByText(/Salvo às|Tudo salvo/).first()).toBeVisible({ timeout: 15_000 });
}

test.describe('Botões livres, colunas, mapa e catálogo', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  let email = '';
  let userId: string | null = null;

  test.afterAll(async () => {
    await deleteUserCompletely(userId, email);
  });

  test('adiciona vários links livres, alterna colunas no Apetite, confere mapa e novo layout do catálogo', async ({ page }) => {
    test.setTimeout(180_000);
    const admin = adminClient();
    email = uniqueEmail('cat');
    const { data: created, error: userError } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Catálogo' },
    });
    expect(userError).toBeNull();
    userId = created.user!.id;

    await signInViaUi(page, email, TEST_PASSWORD);
    await page.goto('/cartoes/novo');
    await page.getByRole('button', { name: /Alimentação/ }).click();
    await page.getByRole('button', { name: 'Ver modelo Apetite' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Usar este modelo' }).click();
    await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });

    await page.getByRole('tab', { name: 'Identidade' }).click();
    await page.locator('#identity-name').fill('Burger do Bairro');

    // ---------------------------------------------------------------- botões livres
    await page.getByRole('tab', { name: 'Botões' }).click();
    await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');

    await page.getByRole('button', { name: 'Adicionar link livre' }).click();
    const menuRow = page.locator('ol > li').filter({ has: page.getByText('Link livre 2', { exact: true }) });
    await menuRow.locator('input[id^="action-"][id$="-label"]').fill('Cardápio completo');
    await menuRow.locator('input[id^="action-"][id$="-value"]').fill('https://exemplo.com/menu');

    await page.getByRole('button', { name: 'Adicionar link livre' }).click();
    const pixRow = page.locator('ol > li').filter({ has: page.getByText('Link livre 3', { exact: true }) });
    await pixRow.locator('input[id^="action-"][id$="-label"]').fill('Pagar com Pix');
    await pixRow.locator('input[id^="action-"][id$="-value"]').fill('https://exemplo.com/pix');

    const previewActions = page.locator('.pdf-preview-scaler .f-apetite__actions a');
    await expect(previewActions).toHaveCount(3);
    await expect(previewActions.nth(1)).toHaveAttribute('href', 'https://exemplo.com/menu');
    await expect(previewActions.nth(1)).toContainText('Cardápio completo');
    await expect(previewActions.nth(2)).toHaveAttribute('href', 'https://exemplo.com/pix');
    await expect(previewActions.nth(2)).toContainText('Pagar com Pix');

    // Apetite: alterna 2 -> 1 coluna e reflete na prévia.
    await expect(page.getByRole('radio', { name: '2 colunas', exact: true })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('radio', { name: '1 coluna', exact: true }).click();
    await expect(page.locator('.pdf-preview-scaler .f-apetite__actions')).toHaveClass(/f-apetite__actions--single/);
    await page.getByRole('radio', { name: '2 colunas', exact: true }).click();
    await expect(page.locator('.pdf-preview-scaler .f-apetite__actions')).not.toHaveClass(/f-apetite__actions--single/);

    // ---------------------------------------------------------------- informações + mapa
    await page.getByRole('tab', { name: 'Informações' }).click();
    await expect(page.getByText('Preencha o endereço para conferir a localização no mapa')).toBeVisible();
    await page.locator('#info-address').fill('Praça das Palmeiras, 12 · Centro');
    const mapLink = page.getByRole('link', { name: /Abrir no Google Maps/ });
    await expect(mapLink).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Pra%C3%A7a%20das%20Palmeiras/);
    await expect(mapLink).toHaveAttribute('target', '_blank');
    await page.getByRole('button', { name: 'Ver no mapa', exact: true }).click();
    const mapFrame = page.locator('#info-map-preview iframe');
    await expect(mapFrame).toHaveAttribute('title', /Prévia do mapa para Praça das Palmeiras/);
    await expect(mapFrame).toHaveAttribute('src', /google\.com\/maps\?q=Pra%C3%A7a%20das%20Palmeiras.*output=embed/);
    await page.getByRole('button', { name: 'Esconder prévia do mapa', exact: true }).click();
    await expect(mapFrame).toHaveCount(0);

    // ---------------------------------------------------------------- catálogo (3 linhas + coluna direita)
    await page.getByRole('tab', { name: 'Catálogo' }).click();
    await page.locator('#catalog-enabled').click();
    await page.getByLabel('Nome da categoria').fill('Lanches');
    await page.getByLabel('Nome do item').fill('Combo da Casa');
    await page.getByLabel('Descrição').fill(LONG_ITEM_DESCRIPTION);
    await page.getByLabel('Preço').fill('29,90');
    await page.getByLabel('Preço').press('Tab');
    await expect(page.getByLabel('Preço')).toHaveValue('R$ 29,90');
    await page.getByRole('button', { name: 'Adicionar foto', exact: true }).click();
    const itemPhotoDialog = page.getByRole('dialog');
    await expect(itemPhotoDialog.getByRole('heading', { name: 'Foto do item' })).toBeVisible();
    await itemPhotoDialog.getByRole('button', { name: 'Usar foto gratuita Hambúrguer' }).click();
    await expect(itemPhotoDialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Foto do item', exact: true })).toBeVisible({ timeout: 20_000 });
    await waitSaved(page);

    // Prévia: catálogo na página 2 com item completo (descrição inteira, preço e botão na direita).
    await expect(page.getByText(/Capa · 1 de 2/)).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'Próxima página' }).click();
    await expect(page.getByText(/Catálogo · 2 de 2/)).toBeVisible();
    const item = page.locator('.pdf-preview-scaler .tp-item').first();
    await expect(item).toHaveCount(1);
    await expect(item.locator('.tp-item__name')).toHaveText('Combo da Casa');
    const itemDesc = item.locator('.tp-item__desc');
    await expect(itemDesc).toHaveText(LONG_ITEM_DESCRIPTION);
    const descFits = await itemDesc.evaluate((el) => el.scrollHeight <= el.clientHeight + 2);
    expect(descFits, 'descrição do item precisa caber inteira em até 3 linhas').toBe(true);
    await expect(item.locator('.tp-item__price')).toHaveText('R$ 29,90');
    const itemCta = item.locator('.tp-item__cta');
    await expect(itemCta).toContainText('Pedir');
    await expect(itemCta).toHaveAttribute('href', /^https:\/\/wa\.me\/5511987654321\?text=/);
    const itemImg = item.locator('.tp-item__photo');
    await expect(itemImg).toHaveAttribute('src', /\/storage\/v1\/object\/sign\/card-assets\//);

    const leftBox = await item.locator('.tp-item__left').boundingBox();
    const sideBox = await item.locator('.tp-item__side').boundingBox();
    const priceBox = await item.locator('.tp-item__price').boundingBox();
    const ctaBox = await itemCta.boundingBox();
    expect(leftBox && sideBox && priceBox && ctaBox).toBeTruthy();
    expect(sideBox!.x).toBeGreaterThan(leftBox!.x + leftBox!.width - 2);
    expect(priceBox!.y).toBeLessThan(ctaBox!.y);
    expect(Math.abs(priceBox!.x + priceBox!.width - (sideBox!.x + sideBox!.width))).toBeLessThan(3);

    // ---------------------------------------------------------------- PDF real: links livres + catálogo
    const downloadPromise = page.waitForEvent('download', { timeout: 90_000 });
    await page.getByRole('button', { name: /Baixar PDF/ }).click();
    const download = await downloadPromise;
    const pdf = await inspectPdf(await download.path());
    expect(pdf.numPages).toBe(2);
    expect(pdf.pages[0].linkUrls).toContain('https://exemplo.com/menu');
    expect(pdf.pages[0].linkUrls).toContain('https://exemplo.com/pix');
    expect(pdf.pages[1].text).toContain('Combo da Casa');
    expect(pdf.pages[1].text).toContain('R$ 29,90');

    // ---------------------------------------------------------------- colapsar e duplicar categoria/itens
    await page.getByRole('tab', { name: 'Catálogo' }).click();
    const itemToggle = page.getByRole('button', { name: /^Combo da Casa/ });
    await expect(itemToggle).toHaveAttribute('aria-expanded', 'true');
    await itemToggle.click();
    await expect(itemToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.ui-collapse[data-state="closed"]')).toHaveCount(1);
    await itemToggle.click();
    await expect(itemToggle).toHaveAttribute('aria-expanded', 'true');

    const categoryToggle = page.getByRole('button', { name: /^Lanches/ });
    await expect(categoryToggle).toHaveAttribute('aria-expanded', 'true');
    await categoryToggle.click();
    await expect(categoryToggle).toHaveAttribute('aria-expanded', 'false');
    await categoryToggle.click();
    await expect(categoryToggle).toHaveAttribute('aria-expanded', 'true');

    await page.getByRole('button', { name: 'Duplicar item 1' }).click();
    await expect(page.getByRole('button', { name: /^Duplicar item / })).toHaveCount(2);
    await expect(page.getByRole('button', { name: /^Combo da Casa/ })).toHaveCount(2);

    await page.getByRole('button', { name: 'Duplicar categoria Lanches' }).click();
    await expect(page.getByRole('button', { name: /^Duplicar categoria / })).toHaveCount(2);
    await expect(page.getByText(/2 de 6 categorias · 4 de 40 itens/)).toBeVisible();
  });
});
