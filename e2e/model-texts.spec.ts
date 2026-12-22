import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import {
  TEST_PASSWORD,
  adminClient,
  deleteUserCompletely,
  ensureDirFor,
  inspectPdf,
  signInViaUi,
  uniqueEmail,
} from './helpers';

async function createUserAndSignIn(page: Page) {
  const admin = adminClient();
  const email = uniqueEmail('model-texts');
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Teste Textos' },
  });
  if (error || !data.user) throw error ?? new Error('createUser failed');
  await signInViaUi(page, email, TEST_PASSWORD);
  return { userId: data.user.id, email };
}

test.describe('Textos do modelo — customizar, ocultar e restaurar', () => {
  test('Pulso: padrão, texto customizado, oculto persistido, restaurado, preservado ao trocar de família e no PDF', async ({ page }) => {
    const user = await createUserAndSignIn(page);
    try {
      await page.goto('/cartoes/novo');
      await page.getByRole('button', { name: /Serviços digitais & criadores/ }).click();
      await page.getByRole('button', { name: 'Ver modelo Pulso' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Usar este modelo' }).click();
      await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });
      const cardId = new URL(page.url()).pathname.split('/').pop()!;
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });

      await page.getByRole('tab', { name: 'Identidade' }).click();
      await expect(page.getByRole('heading', { name: 'Textos do modelo' })).toBeVisible();
      const badge = page.locator('#model-text-badge');
      const preview = page.locator('.pdf-preview-scaler');
      await expect(badge).toHaveValue('Disponível para projetos');
      await expect(preview.getByText('Disponível para projetos').first()).toBeVisible();

      await badge.fill('Aberto a novos projetos');
      await expect(preview.getByText('Aberto a novos projetos').first()).toBeVisible();
      const admin = adminClient();
      await expect
        .poll(
          async () => {
            const { data } = await admin.from('cards').select('content').eq('id', cardId).single();
            return (data?.content as { modelTexts?: { badge?: string | null } } | null)?.modelTexts?.badge;
          },
          { timeout: 15000 },
        )
        .toBe('Aberto a novos projetos');

      // Apagar oculta o selo e persiste "" (não volta ao padrão).
      await badge.fill('');
      await expect(preview.getByText('Aberto a novos projetos')).toHaveCount(0);
      await expect(preview.getByText('Disponível para projetos')).toHaveCount(0);
      await expect
        .poll(
          async () => {
            const { data } = await admin.from('cards').select('content').eq('id', cardId).single();
            const value = (data?.content as { modelTexts?: { badge?: string | null } } | null)?.modelTexts?.badge;
            return value === '' ? 'empty' : String(value);
          },
          { timeout: 15000 },
        )
        .toBe('empty');

      await page.reload();
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.getByRole('tab', { name: 'Identidade' }).click();
      await expect(page.locator('#model-text-badge')).toHaveValue('');
      await expect(page.locator('.pdf-preview-scaler').getByText('Disponível para projetos')).toHaveCount(0);

      // Restaurar padrão volta para null (usa o texto padrão da família).
      await page.getByRole('button', { name: 'Restaurar padrão' }).click();
      await expect(page.locator('#model-text-badge')).toHaveValue('Disponível para projetos');
      await expect(page.locator('.pdf-preview-scaler').getByText('Disponível para projetos').first()).toBeVisible();

      // Customiza de novo para testar persistência ao trocar de família.
      await page.locator('#model-text-badge').fill('Aberto a novos projetos');
      await expect(page.locator('.pdf-preview-scaler').getByText('Aberto a novos projetos').first()).toBeVisible();
      await page.getByRole('tab', { name: 'Modelo' }).click();
      await page.getByRole('button', { name: /^Editorial/ }).first().click();
      await page.getByRole('tab', { name: 'Identidade' }).click();
      await expect(page.locator('[data-model-texts]')).toHaveCount(0);
      await page.getByRole('tab', { name: 'Modelo' }).click();
      await page.getByRole('button', { name: /^Pulso/ }).first().click();
      await page.getByRole('tab', { name: 'Identidade' }).click();
      await expect(page.locator('#model-text-badge')).toHaveValue('Aberto a novos projetos');

      // Preenche WhatsApp para liberar o PDF e confere o texto customizado no arquivo real.
      await page.locator('#identity-name').fill('Lia Marques');
      await page.getByRole('tab', { name: 'Botões' }).click();
      await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');
      await page.waitForTimeout(900);
      const downloadPromise = page.waitForEvent('download', { timeout: 90_000 });
      await page.getByRole('button', { name: /Baixar PDF/ }).click();
      const download = await downloadPromise;
      const pdfPath = join(process.cwd(), 'test-results', 'artifacts', 'model-texts-pulso.pdf');
      ensureDirFor(pdfPath);
      await download.saveAs(pdfPath);
      const pdf = await inspectPdf(pdfPath);
      expect(pdf.pages[0].text).toContain('Aberto a novos projetos');
    } finally {
      await deleteUserCompletely(user.userId, user.email);
    }
  });

  test('Cuidado: registro profissional começa oculto (sem CRP falso) e aparece quando preenchido', async ({ page }) => {
    const user = await createUserAndSignIn(page);
    try {
      await page.goto('/cartoes/novo');
      await page.getByRole('button', { name: /Autônomos & a domicílio/ }).click();
      await page.getByRole('button', { name: 'Ver modelo Cuidado' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Usar este modelo' }).click();
      await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });

      await page.getByRole('tab', { name: 'Identidade' }).click();
      const credential = page.locator('#model-text-credential');
      await expect(credential).toHaveValue('');
      const preview = page.locator('.pdf-preview-scaler');
      await expect(preview.getByText(/CRP/)).toHaveCount(0);

      await credential.fill('CRP 00/00000');
      await expect(preview.getByText('CRP 00/00000').first()).toBeVisible();
      await credential.fill('');
      await expect(preview.getByText('CRP 00/00000')).toHaveCount(0);
    } finally {
      await deleteUserCompletely(user.userId, user.email);
    }
  });
});
