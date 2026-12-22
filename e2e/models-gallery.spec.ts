import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, signInViaUi, uniqueEmail } from './helpers';

test.describe('Galeria pública de modelos', () => {
  test('visitante filtra, busca, abre o preview, troca acabamento e vai para o cadastro', async ({ page }) => {
    await page.goto('/modelos');
    await expect(page.getByRole('heading', { level: 1, name: /Um cartão com a cara do seu negócio/ })).toBeVisible();
    await expect(page.locator('[data-models-count]')).toContainText('72');
    await expect(page.locator('main ul img')).toHaveCount(72);

    await page.getByRole('button', { name: /^Beleza e estética/ }).click();
    await expect(page.locator('[data-models-count]')).toContainText('16');
    await expect(page.locator('main ul img')).toHaveCount(16);

    await page.getByRole('button', { name: /^Todos/ }).click();
    await page.getByRole('button', { name: /^Serviços digitais/ }).click();
    await expect(page.locator('[data-models-count]')).toContainText('12');
    await expect(page.locator('main ul img')).toHaveCount(12);
    await page.getByRole('button', { name: /^Todos/ }).click();
    await page.locator('#models-search').fill('Noir');
    await expect(page.locator('[data-models-count]')).toContainText('4');
    await expect(page.locator('main ul img')).toHaveCount(4);

    await page.locator('#models-search').fill('');
    await page.getByRole('button', { name: 'Ver modelo Editorial Marfim' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Editorial' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Rosé', exact: true }).click();
    await expect(dialog.getByRole('img', { name: /Editorial Rosé/ })).toBeVisible();
    const cta = dialog.getByRole('link', { name: 'Usar este modelo' });
    await expect(cta).toHaveAttribute('href', /\/criar-conta\?modelo=editorial(%3A|:)rosa/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/modelos');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('logado abre o wizard com o modelo pré-selecionado e cria o cartão certo', async ({ page }) => {
    const admin = adminClient();
    const email = uniqueEmail('models');
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Modelos' },
    });
    if (error || !data.user) throw error ?? new Error('createUser failed');
    try {
      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto('/cartoes/novo?modelo=bairro:amarelo');
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('heading', { name: 'Bairro' })).toBeVisible();
      await expect(dialog.getByText(/Amarelo/).first()).toBeVisible();
      await dialog.getByRole('button', { name: 'Usar este modelo' }).click();
      await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });

      const { data: cards, error: cardsError } = await admin
        .from('cards')
        .select('id, family_key, finish_key')
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false });
      if (cardsError) throw cardsError;
      expect(cards?.[0]?.family_key).toBe('bairro');
      expect(cards?.[0]?.finish_key).toBe('amarelo');
    } finally {
      await deleteUserCompletely(data.user.id, email);
    }
  });

  test('galeria logada aponta o CTA para o wizard', async ({ page }) => {
    const admin = adminClient();
    const email = uniqueEmail('models-logged');
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Galeria' },
    });
    if (error || !data.user) throw error ?? new Error('createUser failed');
    try {
      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto('/modelos');
      await page.getByRole('button', { name: 'Ver modelo Editorial Marfim' }).click();
      const cta = page.getByRole('dialog').getByRole('link', { name: 'Usar este modelo' });
      await expect(cta).toHaveAttribute('href', /\/cartoes\/novo\?modelo=editorial(%3A|:)marfim/);
    } finally {
      await deleteUserCompletely(data.user.id, email);
    }
  });
});
