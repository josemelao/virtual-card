import { statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, deleteUserCompletely, findUserByEmail, inspectPdf, uniqueEmail } from './helpers';

test('upload de logo e capa pelo editor persiste, rejeita arquivo inválido e aparece na prévia', async ({ page }) => {
  test.setTimeout(180_000);
  const email = uniqueEmail('upload');

  // Cria uma conta confirmada e entra pela interface.
  await page.goto('/criar-conta');
  await page.getByLabel('Seu nome').fill('Teste Upload');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(TEST_PASSWORD);
  await page.locator('input[name="acceptTerms"]').check();
  await page.getByRole('button', { name: 'Criar minha conta grátis' }).click();
  await page.waitForURL(/\/cartoes$/, { timeout: 30_000 });

  try {
    await page.goto('/cartoes/novo');
    await page.getByRole('button', { name: /Beleza e estética/ }).click();
    await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Usar este modelo' }).click();
    await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });

    await page.getByRole('tab', { name: 'Identidade' }).click();
    await page.locator('#identity-name').fill('Ateliê Upload');

    // 1) Arquivo com extensão/MIME de PNG, mas conteúdo SVG -> recusado no servidor.
    await page.getByLabel('Enviar logo').setInputFiles({
      name: 'falso.png',
      mimeType: 'image/png',
      buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>'),
    });
    await expect(page.getByText('Formato não aceito. Envie uma imagem JPG, PNG ou WebP.')).toBeVisible({ timeout: 15_000 });

    // 2) Logo JPG válida (é redimensionada e virá WebP no bucket).
    await page.getByLabel('Enviar logo').setInputFiles(join(process.cwd(), 'public', 'samples', 'beauty-makeup.jpg'));
    const logoPreview = page.getByAltText('Prévia de enviar logo');
    await expect(logoPreview).toBeVisible({ timeout: 20_000 });
    await expect(logoPreview).toHaveAttribute('src', /\/storage\/v1\/object\/sign\/card-assets\//);

    // 3) Foto de capa JPG válida (pelo modal de foto de capa).
    await page.getByRole('button', { name: 'Escolher foto', exact: true }).click();
    const coverDialog = page.getByRole('dialog');
    await expect(coverDialog.getByRole('heading', { name: 'Foto de capa' })).toBeVisible();
    await coverDialog.getByLabel('Enviar foto de capa').setInputFiles(join(process.cwd(), 'public', 'samples', 'beauty-cover.jpg'));
    await coverDialog.getByRole('button', { name: 'Concluir', exact: true }).click();
    await expect(coverDialog).toHaveCount(0);
    const coverPreview = page.getByAltText('Prévia de enviar foto de capa');
    await expect(coverPreview).toBeVisible({ timeout: 20_000 });

    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });

    // A prévia ao vivo deve conter as imagens do cartão com URLs assinadas:
    // no Editorial a logo aparece no topo e no medalhão (2) + a foto de capa (1).
    const previewImgs = page.locator('.pdf-preview-scaler img');
    await expect(previewImgs).toHaveCount(3);
    for (const src of await previewImgs.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src') ?? ''))) {
      expect(src).toContain('/storage/v1/object/sign/card-assets/');
    }

    // Recarrega e confirma que os uploads persistiram e as URLs foram reassinadas.
    await page.reload();
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await expect(page.getByAltText('Prévia de enviar logo')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByAltText('Prévia de enviar foto de capa')).toBeVisible();

    // Gera um PDF real com as imagens enviadas (o render usa service role e precisa assinar os arquivos do cartão).
    await page.getByRole('tab', { name: 'Botões' }).click();
    await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');
    await page.getByRole('tab', { name: 'Informações' }).click();
    await page.locator('#info-address').fill('Rua das Flores, 123 · Centro');
    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });

    const downloadPromise = page.waitForEvent('download', { timeout: 90_000 });
    await page.getByRole('button', { name: /Baixar PDF/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('cartao-atelie-upload.pdf');
    const downloadedPath = await download.path();
    expect(statSync(downloadedPath).size).toBeGreaterThan(80_000);
    const pdf = await inspectPdf(downloadedPath);
    expect(pdf.numPages).toBe(1);
    expect(pdf.pages[0].text).toContain('Ateliê Upload');
    expect(pdf.pages[0].linkUrls.some((url) => url.startsWith('https://wa.me/5511987654321?text='))).toBe(true);

    await page.getByRole('tab', { name: 'Identidade' }).click();

    // Remover a capa e salvar novamente.
    await page.getByRole('button', { name: 'Remover' }).last().click();
    await expect(page.getByAltText('Prévia de enviar foto de capa')).toHaveCount(0);
    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });
    await page.reload();
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await expect(page.getByAltText('Prévia de enviar logo')).toBeVisible();
    await expect(page.getByAltText('Prévia de enviar foto de capa')).toHaveCount(0);
  } finally {
    const user = await findUserByEmail(email);
    await deleteUserCompletely(user?.id, email);
  }
});
