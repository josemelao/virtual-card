import { expect, test } from '@playwright/test';

test.describe('Nova landing — gráfica de bairro', () => {
  test('hero, seções, vitrine e FAQ estão presentes', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /Seu negócio na tela de quem importa/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Criar meu cartão grátis/ }).first()).toBeVisible();
    await expect(page.locator('#como-funciona')).toBeAttached();
    await expect(page.getByRole('heading', { name: /Do zero ao PDF em três passos/ })).toBeVisible();
    await expect(page.locator('#modelos [data-showcase-card]')).toHaveCount(12);
    await expect(page.locator('#recursos')).toBeAttached();
    await expect(page.getByRole('heading', { name: /Um PDF leve/ })).toBeVisible();
    await expect(page.locator('#duvidas [data-faq-item]')).toHaveCount(6);
    await expect(page.locator('footer').getByText(/Feito para negócios do bairro/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver os 72 modelos' })).toHaveAttribute('href', '/modelos');
  });

  test('mini-builder atualiza a capa ao vivo e troca de nicho', async ({ page }) => {
    await page.goto('/');
    const mainCard = page.locator('[data-hero-card="main"]');
    await expect(mainCard.locator('.pdf-preview-scaler').getByText('Studio Íris').first()).toBeVisible();
    await expect(mainCard).toHaveAttribute('data-family', 'editorial');

    await page.getByLabel('Qual o nome do seu negócio?').fill('Ateliê da Praça');
    await expect(mainCard.locator('.pdf-preview-scaler').getByText('Ateliê da Praça').first()).toBeVisible();

    const builder = page.locator('[data-hero-builder]');
    await builder.getByRole('tab', { name: 'Alimentação' }).click();
    await expect(mainCard).toHaveAttribute('data-family', 'apetite');
    await expect(mainCard.locator('.pdf-preview-scaler').getByText('Ateliê da Praça').first()).toBeVisible();

    await builder.getByRole('tab', { name: 'Serviços', exact: true }).click();
    await expect(mainCard).toHaveAttribute('data-family', 'confianca');
  });

  test('abas da vitrine trocam o trilho de modelos', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#modelos [data-showcase-card]');
    await expect(cards).toHaveCount(12);
    await expect(cards.first()).toHaveAttribute('data-family', 'editorial');

    await page.locator('[data-rail-tab="food"]').click();
    await expect(cards).toHaveCount(12);
    await expect(cards.first()).toHaveAttribute('data-family', 'apetite');
    await expect(page.locator('#modelos').getByText('12 destaques de alimentação')).toBeVisible();
  });

  test('link "Ver os 72 modelos" abre a galeria pública', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Ver os 72 modelos' }).click();
    await expect(page).toHaveURL(/\/modelos$/);
    await expect(page.getByRole('heading', { level: 1, name: /Um cartão com a cara do seu negócio/ })).toBeVisible();
  });

  test('mini-builder usa mockup de celular com um único cartão contido', async ({ page }) => {
    await page.goto('/');
    const phone = page.locator('[data-phone-mockup]');
    await expect(phone).toBeVisible();
    await expect(page.locator('[data-hero-card="back"]')).toHaveCount(0);
    await expect(page.locator('[data-hero-card="main"]')).toHaveCount(1);
    const phoneBox = await phone.boundingBox();
    const cardBox = await page.locator('[data-hero-card="main"]').boundingBox();
    expect(phoneBox).not.toBeNull();
    expect(cardBox).not.toBeNull();
    expect(cardBox!.x).toBeGreaterThanOrEqual(phoneBox!.x - 1);
    expect(cardBox!.y).toBeGreaterThanOrEqual(phoneBox!.y - 1);
    expect(cardBox!.x + cardBox!.width).toBeLessThanOrEqual(phoneBox!.x + phoneBox!.width + 1);
    expect(cardBox!.y + cardBox!.height).toBeLessThanOrEqual(phoneBox!.y + phoneBox!.height + 1);
  });

  test('celular: sem overflow, menu acessível e builder visível', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.getByLabel('Qual o nome do seu negócio?')).toBeVisible();
    await expect(page.locator('[data-phone-mockup]')).toBeVisible();
    await expect(page.locator('[data-hero-card="main"]')).toBeVisible();
    await expect(page.locator('[data-hero-card="back"]')).toHaveCount(0);

    const menuButton = page.locator('button[aria-controls="site-mobile-menu"]');
    await expect(menuButton).toHaveAccessibleName('Abrir menu');
    await menuButton.click();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    await expect(menuButton).toHaveAccessibleName('Fechar menu');
    await expect(page.locator('#site-mobile-menu').getByRole('link', { name: 'Dúvidas' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });
});
