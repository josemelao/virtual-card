import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, signInViaUi, uniqueEmail } from './helpers';

async function createCard() {
  const admin = adminClient();
  const email = uniqueEmail('editor-fixes');
  const { data: userData, error } = await admin.auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Teste Correções' },
  });
  if (error || !userData.user) throw error ?? new Error('createUser failed');
  const { data: card, error: cardError } = await admin
    .from('cards')
    .insert({
      user_id: userData.user.id,
      segment: 'beauty',
      family_key: 'editorial',
      finish_key: 'marfim',
      content: {
        businessName: 'Estúdio Teste',
        categoryLabel: 'Beleza',
        description: 'Cuidado de verdade para o seu dia a dia.',
      },
    })
    .select('id')
    .single();
  if (cardError || !card) throw cardError ?? new Error('insert card failed');
  return { userId: userData.user.id, email, cardId: card.id as string };
}

test.describe('Correções do editor — botões, validação e colapso', () => {
  test('placeholder não some com valor, botão vazio avisa e foca, erros nomeiam o botão e catálogo aponta o WhatsApp', async ({ page }) => {
    const { userId, email, cardId } = await createCard();
    try {
      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto(`/cartoes/${cardId}`);
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });

      // WhatsApp nasce ligado e vazio (placeholder é só exemplo, não valor).
      await page.getByRole('tab', { name: 'Botões' }).click();
      await expect(page.locator('[data-actions-status]')).toContainText('1 ainda está sem preenchimento');
      await expect(page.locator('#action-whatsapp-value')).toHaveValue('');
      await expect(page.locator('#action-whatsapp-value')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.getByText('Preencha este campo para o botão aparecer no cartão.').first()).toBeVisible();
      // O aviso aparece também ao lado da prévia, em qualquer aba, explicando por que o botão não está na capa.
      await expect(page.locator('[data-pending-actions]')).toContainText('1 botão sem dados');
      await expect(page.locator('.pdf-preview-scaler').getByText('Falar no WhatsApp')).toHaveCount(0);

      // Catálogo ativo sem WhatsApp: aviso explica que falta preencher e leva ao campo certo.
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      await page.locator('#catalog-enabled').click();
      await expect(page.getByRole('alert').filter({ hasText: 'O número do WhatsApp ainda não foi preenchido' })).toBeVisible();
      await page.getByRole('button', { name: 'Ir para Botões' }).click();
      await expect(page.locator('#action-whatsapp-value')).toBeFocused();

      // Preencher resolve o aviso e o botão aparece na prévia.
      await page.locator('#action-whatsapp-value').fill('(11) 91234-5678');
      await expect(page.locator('[data-actions-status]')).toContainText('Todos os ativos estão prontos e aparecem no cartão.');
      await expect(page.locator('.pdf-preview-scaler').getByText('Falar no WhatsApp').first()).toBeVisible();
      await expect(page.locator('[data-pending-actions]')).toHaveCount(0);

      // Desliga o catálogo (ficou com categoria/item vazios) para isolar a pendência do botão.
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      await page.locator('#catalog-enabled').click();
      await page.getByRole('tab', { name: 'Botões' }).click();

      // Ligar um botão vazio foca o campo e mostra erro inline; preencher faz aparecer na prévia.
      await page.getByRole('switch', { name: 'Ativar botão Instagram' }).click();
      await expect(page.locator('#action-instagram-value')).toBeFocused();
      await expect(page.locator('#action-instagram-value')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('[data-actions-status]')).toContainText('1 ainda está sem preenchimento');
      await page.locator('#action-instagram-value').fill('@estudio.teste');
      await expect(page.locator('#action-instagram-value')).toHaveAttribute('aria-invalid', 'false');
      await expect(page.locator('.pdf-preview-scaler').getByText('Ver Instagram').first()).toBeVisible();

      // Outro botão vazio: o diálogo de pendências identifica o botão pelo nome.
      await page.getByRole('switch', { name: 'Ativar botão Ligar' }).click();
      await expect(page.locator('#action-phone-value')).toBeFocused();
      await page.getByRole('button', { name: /Baixar PDF/ }).click();
      const dialog = page.getByRole('dialog', { name: /Falta pouco para gerar o PDF/ });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText('Preencha o campo do botão Ligar para ele aparecer no cartão.')).toBeVisible();
      await dialog.getByRole('button', { name: 'Corrigir' }).click();
      await expect(page.locator('#action-phone-value')).toBeFocused();
    } finally {
      await deleteUserCompletely(userId, email);
    }
  });

  test('categorias e itens do catálogo abrem e fecham com animação de altura', async ({ page }) => {
    const { userId, email, cardId } = await createCard();
    try {
      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto(`/cartoes/${cardId}`);
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      await page.locator('#catalog-enabled').click();
      const category = page.locator('section[aria-label="Categoria 1"]');
      await expect(category).toBeVisible();
      const categoryContent = category.locator('.ui-collapse').first();
      const categoryToggle = category.locator('button[aria-expanded]').first();
      await expect(categoryContent).toHaveAttribute('data-state', 'open');
      await categoryToggle.click();
      await expect(categoryContent).toHaveAttribute('data-state', 'closed');
      expect(await categoryContent.evaluate((el) => getComputedStyle(el).animationName)).toBe('ui-collapse-close');
      await expect.poll(async () => categoryContent.evaluate((el) => Math.round(el.getBoundingClientRect().height)), { timeout: 5000 }).toBeLessThanOrEqual(2);
      await categoryToggle.click();
      await expect(categoryContent).toHaveAttribute('data-state', 'open');
      expect(await categoryContent.evaluate((el) => getComputedStyle(el).animationName)).toBe('ui-collapse-open');
      await expect.poll(async () => categoryContent.evaluate((el) => Math.round(el.getBoundingClientRect().height)), { timeout: 5000 }).toBeGreaterThan(80);

      const itemSection = category.locator('li').first();
      const itemContent = itemSection.locator('.ui-collapse').first();
      const itemToggle = itemSection.locator('button[aria-expanded]').first();
      if ((await itemContent.getAttribute('data-state')) === 'closed') await itemToggle.click();
      await expect(itemContent).toHaveAttribute('data-state', 'open');
      await itemToggle.click();
      await expect(itemContent).toHaveAttribute('data-state', 'closed');
      expect(await itemContent.evaluate((el) => getComputedStyle(el).animationName)).toBe('ui-collapse-close');
    } finally {
      await deleteUserCompletely(userId, email);
    }
  });

  test('item salvo monta recolhido de verdade e novo grupo já aceita clique sem fechar/abrir', async ({ page }) => {
    const { userId, email, cardId } = await createCard();
    try {
      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto(`/cartoes/${cardId}`);
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      await page.locator('#catalog-enabled').click();
      const category = page.locator('section[aria-label="Categoria 1"]');
      await expect(category).toBeVisible();
      await category.locator('input[id^="category-name"]').fill('Lanches');
      const namedCategory = page.locator('section[aria-label="Lanches"]');
      await expect(namedCategory).toBeVisible();
      await namedCategory.locator('input[id^="item-name"]').fill('Combo da Casa');
      await expect(page.getByText(/Salvo às|Tudo salvo/).first()).toBeVisible({ timeout: 15_000 });

      // Recarrega: o item monta fechado (estado inicial), mas precisa estar realmente recolhido
      // (sem altura visual nem conteúdo clicável) em vez de "expandido e inert".
      await page.reload();
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      const savedCategory = page.locator('section[aria-label="Lanches"]');
      await expect(savedCategory).toBeVisible();
      const savedItem = savedCategory.locator('li').first();
      const savedContent = savedItem.locator('.ui-collapse').first();
      await expect(savedContent).toHaveAttribute('data-state', 'closed');
      await expect.poll(async () => savedContent.evaluate((el) => Math.round(el.getBoundingClientRect().height)), { timeout: 5000 }).toBeLessThanOrEqual(2);
      expect(await savedContent.evaluate((el) => el.querySelector(':scope > div')?.hasAttribute('inert'))).toBe(true);

      // Abrir e clicar imediatamente nos campos, sem precisar fechar/abrir de novo.
      await savedItem.locator('button[aria-expanded]').first().click();
      await expect(savedContent).toHaveAttribute('data-state', 'open');
      const savedName = savedItem.locator('input[id^="item-name"]');
      await savedName.click();
      await expect(savedName).toBeFocused();
      await savedName.fill('Combo da Casa 2');

      // Novo grupo: o primeiro item monta aberto e aceita clique direto.
      await page.getByRole('button', { name: 'Adicionar categoria' }).click();
      const newCategory = page.locator('section[aria-label="Categoria 2"]');
      await expect(newCategory).toBeVisible();
      const newItem = newCategory.locator('li').first();
      const newContent = newItem.locator('.ui-collapse').first();
      await expect(newContent).toHaveAttribute('data-state', 'open');
      const newName = newItem.locator('input[id^="item-name"]');
      await newName.click();
      await expect(newName).toBeFocused();
      await newName.fill('Item novo');
      await expect(newName).toHaveValue('Item novo');
    } finally {
      await deleteUserCompletely(userId, email);
    }
  });
});
