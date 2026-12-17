import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, findUserByEmail, signInViaUi, uniqueEmail } from './helpers';

test('limite de 20 cartões mostra erro no modal e não trava a galeria', async ({ page }) => {
  test.setTimeout(120_000);
  const admin = adminClient();
  const email = uniqueEmail('limite');
  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Teste Limite' },
  });
  expect(error).toBeNull();
  const userId = created.user!.id;

  try {
    const rows = Array.from({ length: 20 }, (_, index) => ({
      user_id: userId,
      segment: 'beauty',
      family_key: 'editorial',
      finish_key: 'marfim',
      content: { businessName: `Cartão ${index + 1}` },
    }));
    const { error: insertError } = await admin.from('cards').insert(rows);
    expect(insertError).toBeNull();

    await signInViaUi(page, email, TEST_PASSWORD);
    await page.goto('/cartoes/novo');
    await page.getByRole('button', { name: /Beleza e estética/ }).click();
    await page.getByRole('button', { name: 'Ver modelo Editorial Marfim' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Usar este modelo' }).click();

    // A Server Action recusa o 21º cartão; o erro aparece dentro do modal e os controles voltam a funcionar.
    await expect(dialog.getByRole('alert').filter({ hasText: /limite de 20 cartões/ })).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole('button', { name: 'Rosé', exact: true })).toBeEnabled();
    const submit = dialog.getByRole('button', { name: 'Usar este modelo' });
    await expect(submit).toBeEnabled();
    // Continua no mesmo lugar (não navegou para um editor).
    await expect(page).toHaveURL(/\/cartoes\/novo$/);

    // O modal não ficou travado: dá para fechar normalmente.
    await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(dialog).toHaveCount(0);
  } finally {
    const user = await findUserByEmail(email);
    await deleteUserCompletely(user?.id ?? userId, email);
  }
});
