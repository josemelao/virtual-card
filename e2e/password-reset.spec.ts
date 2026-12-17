import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, uniqueEmail } from './helpers';

const MAILPIT = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324';

test.describe('Recuperação de senha', () => {
  test('pede o link por e-mail, redefine a senha e entra com a nova', async ({ page, request }) => {
    test.setTimeout(120_000);
    const admin = adminClient();
    const email = uniqueEmail('senha');
    const newPassword = 'NovaSenhaForte456!';
    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Senha' },
    });
    expect(error).toBeNull();
    const userId = created.user!.id;

    try {
      await page.goto('/recuperar-senha');
      await expect(page.getByRole('heading', { level: 1, name: 'Esqueceu a senha?' })).toBeVisible();
      await page.getByLabel('E-mail').fill(email);
      await page.getByRole('button', { name: 'Enviar link de recuperação' }).click();
      await expect(page.getByText(/Se existir uma conta com este e-mail/)).toBeVisible({ timeout: 15_000 });

      // Busca o e-mail no Mailpit local e extrai o link de recuperação.
      let link: string | null = null;
      for (let attempt = 0; attempt < 20 && !link; attempt++) {
        const listResponse = await request.get(`${MAILPIT}/api/v1/messages`);
        if (listResponse.ok()) {
          const list = (await listResponse.json()) as { messages?: { ID: string }[] };
          for (const message of list.messages ?? []) {
            const detailResponse = await request.get(`${MAILPIT}/api/v1/message/${message.ID}`);
            if (!detailResponse.ok()) continue;
            const detail = (await detailResponse.json()) as { HTML?: string; Text?: string; To?: { Address?: string }[] };
            const recipients = (detail.To ?? []).map((to) => to.Address?.toLowerCase());
            if (recipients.length > 0 && !recipients.includes(email.toLowerCase())) continue;
            const body = (detail.HTML ?? detail.Text ?? '').replace(/&amp;/g, '&');
            const links = body.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
            link = links.find((url) => /token|recovery|verify|confirm/i.test(url)) ?? null;
            if (link) break;
          }
        }
        if (!link) await page.waitForTimeout(500);
      }
      expect(link, 'link de recuperação enviado por e-mail').toBeTruthy();

      await page.goto(link!);
      await page.waitForURL(/\/redefinir-senha$/, { timeout: 30_000 });
      await expect(page.getByRole('heading', { level: 1, name: 'Crie uma nova senha' })).toBeVisible();

      await page.locator('#reset-password').fill(newPassword);
      await page.locator('#reset-confirm').fill(newPassword);
      await page.getByRole('button', { name: 'Salvar nova senha e entrar' }).click();
      await page.waitForURL(/\/cartoes\?senha=atualizada$/, { timeout: 30_000 });
      await expect(page.getByText('Senha atualizada com sucesso!')).toBeVisible();

      // Sai e entra com a nova senha.
      await page.getByRole('button', { name: 'Sair da conta' }).click();
      await page.waitForURL((url) => url.pathname === '/', { timeout: 30_000 });
      await page.goto('/entrar');
      await page.getByLabel('E-mail').fill(email);
      await page.getByLabel('Senha', { exact: true }).fill(newPassword);
      await Promise.all([page.waitForURL(/\/cartoes$/), page.getByRole('button', { name: 'Entrar', exact: true }).click()]);
      await expect(page.getByRole('heading', { level: 1, name: 'Meus cartões' })).toBeVisible();
    } finally {
      await deleteUserCompletely(userId, email);
    }
  });

  test('link de recuperação inválido mostra aviso amigável', async ({ page }) => {
    await page.goto('/auth/confirm?token_hash=invalido&type=recovery&next=/redefinir-senha');
    await page.waitForURL(/\/entrar\?erro=link-invalido$/);
    await expect(page.getByRole('alert').filter({ hasText: /expirou ou já foi usado/ })).toBeVisible();

    await page.goto('/redefinir-senha');
    await expect(page.getByRole('heading', { name: 'Link expirado ou já usado' })).toBeVisible();
    await page.getByRole('link', { name: 'Pedir um novo link' }).click();
    await expect(page).toHaveURL(/\/recuperar-senha$/);
  });
});
