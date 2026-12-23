import { expect, test } from '@playwright/test';

test.describe('Páginas públicas', () => {
  test('landing apresenta proposta, modelos, recursos e dúvidas', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /Seu negócio na tela de quem importa/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Criar meu cartão grátis/ }).first()).toBeVisible();

    await expect(page.locator('#como-funciona')).toBeAttached();
    await expect(page.getByRole('heading', { name: /Do zero ao PDF em três passos/ })).toBeVisible();
    await expect(page.locator('#modelos [data-showcase-card]')).toHaveCount(12);
    await expect(page.locator('#modelos [data-showcase-card] img')).toHaveCount(12);
    await expect(page.getByRole('heading', { name: /Um PDF leve/ })).toBeVisible();
    await expect(page.locator('#duvidas [data-faq-item]')).toHaveCount(6);
    await expect(page.locator('footer').getByText(/Feito para negócios do bairro/)).toBeVisible();

    // O CTA de modelos abre a galeria pública completa.
    await page.getByRole('link', { name: 'Ver os 72 modelos' }).click();
    await expect(page).toHaveURL(/\/modelos$/);
    await expect(page.getByRole('heading', { level: 1, name: /Um cartão com a cara do seu negócio/ })).toBeVisible();
  });

  test('FAQ anima ao abrir/fechar e funciona pelo teclado', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('#duvidas [data-faq-item]');
    await expect(items).toHaveCount(6);
    const second = items.nth(1);
    const button = second.locator('button[aria-expanded]');
    const panel = second.locator('[role="region"]');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('inert', '');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    await expect.poll(async () => panel.evaluate((el) => getComputedStyle(el).gridTemplateRows)).not.toBe('0px');
    const transition = await panel.evaluate((el) => {
      const style = getComputedStyle(el);
      return { property: style.transitionProperty, rows: style.gridTemplateRows };
    });
    expect(transition.property).toContain('grid-template-rows');
    expect(transition.rows).not.toBe('0px');
    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('inert', '');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const duration = await panel.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration).toMatch(/^(0s|0\.01ms|1e-05s)$/);
  });

  test('termos e privacidade abrem com conteúdo completo', async ({ page }) => {
    await page.goto('/termos');
    await expect(page.getByRole('heading', { level: 1, name: 'Termos de uso' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '3. Seu conteúdo e suas responsabilidades' })).toBeVisible();

    await page.goto('/privacidade');
    await expect(page.getByRole('heading', { level: 1, name: 'Política de Privacidade' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Seus direitos/ })).toBeVisible();
    await expect(page.getByText(/Lei Geral de Proteção de Dados/).first()).toBeVisible();
  });

  test('área logada redireciona visitante para o login', async ({ page }) => {
    await page.goto('/cartoes');
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entre na sua conta' })).toBeVisible();

    await page.goto('/cartoes/novo');
    await expect(page).toHaveURL(/\/entrar\?next=%2Fcartoes%2Fnovo$/);
  });

  test('login com credenciais erradas mostra erro em português', async ({ page }) => {
    await page.goto('/entrar');
    await page.getByLabel('E-mail').fill('ninguem@example.com');
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada-123');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'E-mail ou senha incorretos' })).toBeVisible();
    await expect(page).toHaveURL(/\/entrar$/);
  });

  test('rota de amostra devolve 404 para modelo inexistente', async ({ page }) => {
    // Com ENABLE_SAMPLE_RENDER ativo (local/testes), um modelo inválido continua respondendo 404.
    // Em produção sem essa variável, a rota inteira responde 404 — comportamento conferido no deploy.
    const response = await page.request.get('/render-sample/modelo-que-nao-existe/marfim');
    expect(response.status()).toBe(404);
    const invalidFinish = await page.request.get('/render-sample/editorial/acabamento-que-nao-existe');
    expect(invalidFinish.status()).toBe(404);
  });
});
